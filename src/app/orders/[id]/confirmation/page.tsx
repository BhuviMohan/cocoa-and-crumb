import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  PackageSearch,
  AlertTriangle,
} from 'lucide-react';
import { getOrderById, getSettings } from '@/lib/data/repository';
import { formatINR } from '@/lib/config';
import { buildCustomerShareOrderLink } from '@/lib/notifications/whatsapp';
import { RetryPaymentButton } from '@/components/orders/RetryPaymentButton';

export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [order, settings] = await Promise.all([getOrderById(id), getSettings()]);

  if (!order) {
    notFound();
  }

  const isPendingOnline =
    order.payment_method === 'razorpay' &&
    (order.payment_status === 'pending' || order.payment_status === 'failed');

  const whatsappShareUrl = buildCustomerShareOrderLink(
    order,
    settings.whatsapp_number
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#3E2723]/10 shadow-md space-y-6">
        <div className="text-center space-y-3">
          {isPendingOnline ? (
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-8 h-8" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
          )}

          <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
            {isPendingOnline ? 'Payment Pending' : 'Order Confirmed'}
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#3E2723]">
            {isPendingOnline
              ? `Complete Payment for ${order.order_number}`
              : `Thank you, ${order.customer_name}!`}
          </h1>
          <p className="text-sm text-[#5D4037]">
            Order ID:{' '}
            <strong className="text-[#3E2723]">{order.order_number}</strong>
          </p>
        </div>

        {isPendingOnline && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-3">
            <p className="text-sm text-amber-900">
              Your order is saved, but payment hasn&apos;t been completed yet.
            </p>
            <RetryPaymentButton
              orderId={order.id}
              razorpayOrderId={order.razorpay_order_id}
              amountInr={order.total_inr}
            />
          </div>
        )}

        <div className="rounded-2xl bg-[#FFF8F0] p-5 border border-[#3E2723]/10 space-y-2 text-sm">
          <div className="flex items-center gap-2 font-semibold text-[#3E2723]">
            <Clock className="w-4 h-4 text-[#C68642]" />
            <span>
              {order.fulfillment_type === 'delivery'
                ? 'Scheduled Delivery'
                : 'Scheduled Self-Pickup'}
              : {order.delivery_date} ({order.delivery_slot})
            </span>
          </div>
          {order.delivery_address && (
            <p className="text-xs text-[#5D4037] pl-6">
              {order.delivery_address}
              {order.delivery_pincode ? ` — ${order.delivery_pincode}` : ''}
            </p>
          )}
        </div>

        {/* Items */}
        <div className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-[#3E2723]">
            Items in Your Box
          </h2>
          <div className="divide-y divide-[#3E2723]/10">
            {(order.items ?? []).map((item) => (
              <div key={item.id} className="py-2.5 flex justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#3E2723]">
                    {item.quantity} × {item.product_name}
                  </p>
                  <p className="text-xs text-[#795548]">{item.variant_label}</p>
                  {item.box_message && (
                    <p className="text-xs italic text-[#C68642]">
                      Note: &ldquo;{item.box_message}&rdquo;
                    </p>
                  )}
                </div>
                <span className="font-semibold text-[#3E2723]">
                  {formatINR(item.line_total_inr)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#3E2723]/10 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#5D4037]">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal_inr)}</span>
            </div>
            <div className="flex justify-between text-[#5D4037]">
              <span>Delivery Fee</span>
              <span>
                {order.delivery_fee_inr === 0
                  ? 'FREE'
                  : formatINR(order.delivery_fee_inr)}
              </span>
            </div>
            {order.discount_inr > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount ({order.coupon_code})</span>
                <span>−{formatINR(order.discount_inr)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base text-[#3E2723] pt-2 border-t border-[#3E2723]/10">
              <span>Total ({order.payment_method.toUpperCase()})</span>
              <span>{formatINR(order.total_inr)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold py-3 px-5 text-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Share on WhatsApp
          </a>
          <Link
            href={`/track?order=${encodeURIComponent(order.order_number)}&phone=${encodeURIComponent(order.customer_phone)}`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#3E2723] hover:bg-[#2C1814] text-[#FFF8F0] font-semibold py-3 px-5 text-sm transition-colors"
          >
            <PackageSearch className="w-4 h-4" />
            Track Order
          </Link>
        </div>
      </div>
    </div>
  );
}
