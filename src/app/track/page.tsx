'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  PackageSearch,
  CheckCircle2,
  ChefHat,
  Truck,
  Sparkles,
  Loader2,
} from 'lucide-react';
import type { Order, OrderStatus } from '@/types/database';
import { formatINR } from '@/lib/config';
import { useToast } from '@/components/providers/ToastProvider';

const STEPS: Array<{
  key: OrderStatus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: 'received', label: 'Received', icon: CheckCircle2 },
  { key: 'baking', label: 'Baking Fresh', icon: ChefHat },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Sparkles },
];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [orderNumber, setOrderNumber] = useState(
    searchParams.get('order') || ''
  );
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);

  const lookup = async (num: string, ph: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: num, phone: ph }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Order not found', 'error');
        setOrder(null);
      } else {
        setOrder(data.order);
      }
    } catch {
      showToast('Could not look up order', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const o = searchParams.get('order');
    const p = searchParams.get('phone');
    if (o && p) {
      lookup(o, p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookup(orderNumber, phone);
  };

  const activeStepIdx = order
    ? STEPS.findIndex((s) => s.key === order.order_status)
    : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
          Live Bake Status
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723]">
          Track Your Order
        </h1>
        <p className="text-sm text-[#5D4037]">
          Enter your Order ID (e.g. <code>CC-2026-1001</code>) and phone number (try{' '}
          <code>9876501234</code> for demo).
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="track-order" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Order ID
            </label>
            <input
              id="track-order"
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="CC-2026-1001"
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#C68642]"
            />
          </div>
          <div>
            <label htmlFor="track-phone" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Mobile Number
            </label>
            <input
              id="track-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876501234"
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#3E2723] hover:bg-[#2C1814] text-[#FFF8F0] font-semibold py-3 text-sm transition-colors"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <PackageSearch className="w-4 h-4" />
          )}
          Track Order
        </button>
      </form>

      {order && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#3E2723]/10 shadow-sm space-y-6">
          <div className="flex flex-wrap justify-between gap-2 border-b border-[#3E2723]/10 pb-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#3E2723]">
                {order.order_number}
              </h2>
              <p className="text-xs text-[#795548]">
                {order.fulfillment_type === 'delivery' ? 'Delivery' : 'Pickup'} on{' '}
                <strong>{order.delivery_date}</strong> ({order.delivery_slot})
              </p>
            </div>
            <span className="font-bold text-lg text-[#3E2723]">
              {formatINR(order.total_inr)}
            </span>
          </div>

          {order.order_status === 'cancelled' ? (
            <div className="p-4 rounded-2xl bg-red-50 text-red-800 text-sm font-semibold text-center">
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STEPS.map((step, idx) => {
                const completed = idx <= activeStepIdx;
                return (
                  <div
                    key={step.key}
                    className={`p-3.5 rounded-2xl border text-center transition-all ${
                      completed
                        ? 'bg-[#FFF8F0] border-[#C68642] text-[#3E2723]'
                        : 'bg-gray-50 border-gray-200 text-gray-400'
                    }`}
                  >
                    <step.icon
                      className={`w-6 h-6 mx-auto mb-1.5 ${
                        completed ? 'text-[#C68642]' : 'text-gray-300'
                      }`}
                    />
                    <span className="text-xs font-bold block">{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="space-y-2 pt-2 border-t border-[#3E2723]/10 text-sm">
            {(order.items ?? []).map((item) => (
              <div key={item.id} className="flex justify-between">
                <span>
                  {item.quantity} × {item.product_name} ({item.variant_label})
                </span>
                <span className="font-semibold">
                  {formatINR(item.line_total_inr)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
