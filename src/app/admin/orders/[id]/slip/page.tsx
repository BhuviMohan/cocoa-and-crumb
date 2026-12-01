import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { getOrderById, getSettings } from '@/lib/data/repository';
import { formatINR } from '@/lib/config';
import { PrintSlipButton } from '@/components/admin/PrintSlipButton';

export const dynamic = 'force-dynamic';

export default async function PackingSlipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const { id } = await params;
  const [order, settings] = await Promise.all([getOrderById(id), getSettings()]);
  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6 no-print">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5D4037]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin
        </Link>
        <PrintSlipButton />
      </div>

      <div className="bg-white border-2 border-[#3E2723] rounded-2xl p-6 space-y-5 text-sm">
        <div className="flex justify-between items-start border-b border-[#3E2723]/20 pb-4">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#3E2723]">
              {settings.brand_name}
            </h1>
            <p className="text-xs text-[#795548]">Packing Slip</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-base text-[#3E2723]">
              {order.order_number}
            </p>
            <p className="text-xs text-[#795548]">
              {order.delivery_date} • {order.delivery_slot}
            </p>
          </div>
        </div>

        <div>
          <p className="font-bold text-[#3E2723]">Deliver To:</p>
          <p>{order.customer_name}</p>
          <p>Phone: {order.customer_phone}</p>
          <p className="text-xs text-[#5D4037] mt-1">
            {order.fulfillment_type === 'pickup'
              ? 'SELF-PICKUP'
              : `${order.delivery_address || ''} ${order.delivery_pincode || ''}`}
          </p>
        </div>

        <table className="w-full text-left border-t border-b border-[#3E2723]/20 py-2">
          <thead>
            <tr className="text-xs text-[#795548] border-b border-[#3E2723]/10">
              <th className="py-2">Item</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(order.items ?? []).map((item) => (
              <tr key={item.id} className="border-b border-[#3E2723]/10 last:border-0">
                <td className="py-2">
                  <p className="font-semibold text-[#3E2723]">
                    {item.product_name} ({item.variant_label})
                  </p>
                  {item.box_message && (
                    <p className="text-xs italic text-[#C68642]">
                      Box Note: &ldquo;{item.box_message}&rdquo;
                    </p>
                  )}
                </td>
                <td className="py-2 text-center">{item.quantity}</td>
                <td className="py-2 text-right">{formatINR(item.line_total_inr)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-between font-bold text-base text-[#3E2723]">
          <span>
            Total ({order.payment_method.toUpperCase()} —{' '}
            {order.payment_status.replace(/_/g, ' ')})
          </span>
          <span>{formatINR(order.total_inr)}</span>
        </div>

        {order.notes && (
          <p className="text-xs bg-[#FFF8F0] p-3 rounded-xl border border-[#3E2723]/15">
            <strong>Notes:</strong> {order.notes}
          </p>
        )}
      </div>
    </div>
  );
}
