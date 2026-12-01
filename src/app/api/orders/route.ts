import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import {
  countOrdersForDate,
  createOrder,
  getBlockedDates,
  getCouponByCode,
  getProducts,
  getSettings,
  incrementCouponUsage,
  updateOrderStatus,
} from '@/lib/data/repository';
import { calculateOrderTotals } from '@/lib/pricing';
import { checkDateAvailability } from '@/lib/slots';
import { createOrderSchema } from '@/lib/validation/schemas';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { notifyOwnerOrderWhatsApp } from '@/lib/notifications/whatsapp';
import { sendOrderConfirmationEmail } from '@/lib/notifications/email';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `CC-${year}-${suffix}`;
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`orders:${ip}`, 10, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many order attempts. Please try again in ${rate.retryAfterSeconds}s.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || 'Invalid checkout details.' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const [settings, blockedDates, products, existingOrdersForDate] =
      await Promise.all([
        getSettings(),
        getBlockedDates(),
        getProducts(),
        countOrdersForDate(input.deliveryDate),
      ]);

    const availability = checkDateAvailability({
      requestedDate: input.deliveryDate,
      settings,
      blockedDates,
      existingOrdersCountForDate: existingOrdersForDate,
    });

    if (!availability.available) {
      return NextResponse.json(
        { error: availability.reason },
        { status: 400 }
      );
    }

    // Recompute authoritative item prices from server catalog
    const authoritativeItems: Array<{
      product_id: string;
      variant_id: string;
      product_name: string;
      variant_label: string;
      unit_price_inr: number;
      quantity: number;
      line_total_inr: number;
      box_message: string | null;
    }> = [];

    for (const reqItem of input.items) {
      const product = products.find((p) => p.id === reqItem.productId);
      if (!product || !product.in_stock) {
        return NextResponse.json(
          { error: 'One or more selected brownies are currently sold out.' },
          { status: 400 }
        );
      }
      const variant = (product.variants ?? []).find(
        (v) => v.id === reqItem.variantId
      );
      if (!variant || !variant.in_stock) {
        return NextResponse.json(
          { error: `Selected pack for ${product.name} is unavailable.` },
          { status: 400 }
        );
      }

      authoritativeItems.push({
        product_id: product.id,
        variant_id: variant.id,
        product_name: product.name,
        variant_label: variant.label,
        unit_price_inr: variant.price_inr,
        quantity: reqItem.quantity,
        line_total_inr: variant.price_inr * reqItem.quantity,
        box_message: reqItem.boxMessage?.trim() || null,
      });
    }

    let coupon = null;
    if (input.couponCode) {
      coupon = await getCouponByCode(input.couponCode);
      if (!coupon) {
        return NextResponse.json(
          { error: 'Invalid coupon code.' },
          { status: 400 }
        );
      }
    }

    const totals = calculateOrderTotals({
      items: authoritativeItems.map((i) => ({
        unitPriceInr: i.unit_price_inr,
        quantity: i.quantity,
      })),
      fulfillmentType: input.fulfillmentType,
      settings,
      coupon,
    });

    if (totals.couponError) {
      return NextResponse.json({ error: totals.couponError }, { status: 400 });
    }

    let authUserId: string | null = null;
    if (isSupabaseConfigured()) {
      const sb = await createServerSupabaseClient();
      const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
      authUserId = data.user?.id ?? null;
    }

    const cleanPhone = input.customerPhone.replace(/\D/g, '').slice(-10);
    const orderNumber = generateOrderNumber();

    const createdOrder = await createOrder({
      order: {
        order_number: orderNumber,
        customer_id: null,
        auth_user_id: authUserId,
        customer_name: input.customerName,
        customer_phone: cleanPhone,
        customer_email: input.customerEmail || null,
        fulfillment_type: input.fulfillmentType,
        delivery_address:
          input.fulfillmentType === 'delivery'
            ? input.deliveryAddress || null
            : 'Self-Pickup from Home Kitchen',
        delivery_pincode:
          input.fulfillmentType === 'delivery'
            ? input.deliveryPincode || null
            : null,
        delivery_date: input.deliveryDate,
        delivery_slot: input.deliverySlot,
        subtotal_inr: totals.subtotalInr,
        delivery_fee_inr: totals.deliveryFeeInr,
        discount_inr: totals.discountInr,
        total_inr: totals.totalInr,
        coupon_code: coupon && totals.discountInr > 0 ? coupon.code : null,
        payment_method: input.paymentMethod,
        payment_status:
          input.paymentMethod === 'cod' ? 'cod_pending' : 'pending',
        order_status: 'received',
        razorpay_order_id: null,
        razorpay_payment_id: null,
        notes: input.notes || null,
      },
      items: authoritativeItems,
    });

    // If Cash on Delivery, finalize immediately & notify
    if (input.paymentMethod === 'cod') {
      if (coupon && totals.discountInr > 0) {
        await incrementCouponUsage(coupon.code);
      }
      await Promise.allSettled([
        notifyOwnerOrderWhatsApp(createdOrder, settings.whatsapp_number),
        sendOrderConfirmationEmail(createdOrder),
      ]);

      return NextResponse.json({
        order: createdOrder,
        paymentMode: 'cod',
      });
    }

    // Razorpay online payment: create Razorpay order server-side
    const rzpKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (rzpKeyId && rzpKeySecret) {
      const razorpay = new Razorpay({
        key_id: rzpKeyId,
        key_secret: rzpKeySecret,
      });

      const rzpOrder = await razorpay.orders.create({
        amount: totals.totalInr * 100, // paise
        currency: 'INR',
        receipt: createdOrder.order_number,
        notes: {
          order_id: createdOrder.id,
          order_number: createdOrder.order_number,
        },
      });

      await updateOrderStatus({
        orderId: createdOrder.id,
        razorpay_order_id: rzpOrder.id,
      });

      return NextResponse.json({
        order: { ...createdOrder, razorpay_order_id: rzpOrder.id },
        paymentMode: 'razorpay',
        razorpay: {
          keyId: rzpKeyId,
          orderId: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
        },
      });
    }

    // Demo Razorpay fallback when test keys are not yet configured
    const demoRzpOrderId = `order_demo_${Date.now()}`;
    await updateOrderStatus({
      orderId: createdOrder.id,
      razorpay_order_id: demoRzpOrderId,
    });

    return NextResponse.json({
      order: { ...createdOrder, razorpay_order_id: demoRzpOrderId },
      paymentMode: 'razorpay_demo',
      razorpay: {
        keyId: 'demo_key',
        orderId: demoRzpOrderId,
        amount: totals.totalInr * 100,
        currency: 'INR',
      },
    });
  } catch (err) {
    console.error('Order creation error:', err);
    return NextResponse.json(
      { error: 'Unable to create your order. Please try again.' },
      { status: 500 }
    );
  }
}
