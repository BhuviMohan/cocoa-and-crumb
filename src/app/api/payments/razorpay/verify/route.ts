import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getOrderById,
  getSettings,
  incrementCouponUsage,
  updateOrderStatus,
} from '@/lib/data/repository';
import { notifyOwnerOrderWhatsApp } from '@/lib/notifications/whatsapp';
import { sendOrderConfirmationEmail } from '@/lib/notifications/email';

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  failed: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid payment verification payload.' },
        { status: 400 }
      );
    }

    const {
      orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      failed,
    } = parsed.data;

    const existing = await getOrderById(orderId);
    if (!existing) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    if (failed) {
      await updateOrderStatus({ orderId, payment_status: 'failed' });
      return NextResponse.json(
        { error: 'Payment was cancelled or failed. You can retry anytime.' },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    const isDemo =
      !secret && razorpayOrderId.startsWith('order_demo_');

    if (!isDemo) {
      if (!secret) {
        return NextResponse.json(
          { error: 'Razorpay secret is not configured on the server.' },
          { status: 500 }
        );
      }
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (expectedSignature !== razorpaySignature) {
        await updateOrderStatus({ orderId, payment_status: 'failed' });
        return NextResponse.json(
          { error: 'Payment signature verification failed.' },
          { status: 400 }
        );
      }
    }

    const updatedOrder = await updateOrderStatus({
      orderId,
      payment_status: 'paid',
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
    });

    if (updatedOrder) {
      if (updatedOrder.coupon_code) {
        await incrementCouponUsage(updatedOrder.coupon_code);
      }
      const settings = await getSettings();
      await Promise.allSettled([
        notifyOwnerOrderWhatsApp(updatedOrder, settings.whatsapp_number),
        sendOrderConfirmationEmail(updatedOrder),
      ]);
    }

    return NextResponse.json({ verified: true, order: updatedOrder });
  } catch {
    return NextResponse.json(
      { error: 'Payment verification failed.' },
      { status: 500 }
    );
  }
}
