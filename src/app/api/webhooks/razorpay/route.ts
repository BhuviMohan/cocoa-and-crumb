import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  getOrderByRazorpayOrderId,
  getSettings,
  incrementCouponUsage,
  updateOrderStatus,
} from '@/lib/data/repository';
import { notifyOwnerOrderWhatsApp } from '@/lib/notifications/whatsapp';
import { sendOrderConfirmationEmail } from '@/lib/notifications/email';

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature');

  if (!signature) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (expected !== signature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const event = JSON.parse(rawBody) as {
    event: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
        };
      };
    };
  };

  const paymentEntity = event.payload?.payment?.entity;
  const rzpOrderId = paymentEntity?.order_id;
  const rzpPaymentId = paymentEntity?.id;

  if (!rzpOrderId) {
    return NextResponse.json({ received: true });
  }

  const order = await getOrderByRazorpayOrderId(rzpOrderId);
  if (!order) {
    return NextResponse.json({ received: true });
  }

  if (event.event === 'payment.captured' && order.payment_status !== 'paid') {
    const updated = await updateOrderStatus({
      orderId: order.id,
      payment_status: 'paid',
      razorpay_payment_id: rzpPaymentId,
    });
    if (updated) {
      if (updated.coupon_code) {
        await incrementCouponUsage(updated.coupon_code);
      }
      const settings = await getSettings();
      await Promise.allSettled([
        notifyOwnerOrderWhatsApp(updated, settings.whatsapp_number),
        sendOrderConfirmationEmail(updated),
      ]);
    }
  } else if (event.event === 'payment.failed') {
    await updateOrderStatus({
      orderId: order.id,
      payment_status: 'failed',
    });
  }

  return NextResponse.json({ received: true });
}
