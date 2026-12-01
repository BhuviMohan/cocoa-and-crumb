'use client';

import React, { useState } from 'react';
import { KeyRound, RotateCcw, Loader2, ShoppingBag } from 'lucide-react';
import type { Order } from '@/types/database';
import { formatINR } from '@/lib/config';
import { useToast } from '@/components/providers/ToastProvider';
import { useCart } from '@/components/providers/CartProvider';

export default function AccountPage() {
  const { showToast } = useToast();
  const { addItem } = useCart();

  const [contact, setContact] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [demoHint, setDemoHint] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', contact }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not send OTP', 'error');
      } else {
        setOtpSent(true);
        if (data.demoHint) setDemoHint(data.demoHint);
        showToast('OTP sent! Check your inbox or SMS.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', contact, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Invalid OTP', 'error');
      } else {
        setOrders(data.orders || []);
        showToast('Signed in!');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = (order: Order) => {
    (order.items ?? []).forEach((item) => {
      if (!item.product_id || !item.variant_id) return;
      addItem({
        productId: item.product_id,
        productSlug: 'classic-belgian-dark-fudge',
        productName: item.product_name,
        imageUrl: '/images/products/classic-fudge.jpg',
        variantId: item.variant_id,
        variantLabel: item.variant_label,
        unitPriceInr: item.unit_price_inr,
        quantity: item.quantity,
        boxMessage: item.box_message || undefined,
      });
    });
    showToast(`Added items from ${order.order_number} to your box!`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="text-center space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
          Past Orders &amp; Quick Reorder
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723]">
          My Orders
        </h1>
        <p className="text-sm text-[#5D4037]">
          Sign in with your phone number or email OTP to view past orders and
          reorder in one tap.
        </p>
      </div>

      {orders === null ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#3E2723]/10 shadow-sm space-y-4">
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label htmlFor="otp-contact" className="block text-xs font-semibold text-[#5D4037] mb-1">
                  Mobile Number or Email
                </label>
                <input
                  id="otp-contact"
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="9876501234 or riya@example.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#3E2723] text-white font-semibold py-3 text-sm"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                Send One-Time Passcode
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {demoHint && (
                <div className="p-3 rounded-xl bg-[#FFF8F0] border border-[#C68642]/30 text-xs text-[#5D4037]">
                  <strong>Demo Mode:</strong> {demoHint}
                </div>
              )}
              <div>
                <label htmlFor="otp-code" className="block text-xs font-semibold text-[#5D4037] mb-1">
                  Enter 6-Digit OTP sent to {contact}
                </label>
                <input
                  id="otp-code"
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm tracking-widest"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C68642] text-white font-semibold py-3 text-sm"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Verify &amp; View Orders
              </button>
            </form>
          )}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#3E2723]/10 space-y-3">
          <ShoppingBag className="w-10 h-10 text-[#C68642] mx-auto" />
          <p className="font-serif text-xl font-bold text-[#3E2723]">
            No past orders found for {contact}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl p-5 border border-[#3E2723]/10 space-y-3"
            >
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-serif font-bold text-lg text-[#3E2723]">
                    {order.order_number}
                  </span>
                  <p className="text-xs text-[#795548]">
                    {order.delivery_date} • {order.order_status.replace(/_/g, ' ')}
                  </p>
                </div>
                <span className="font-bold text-[#3E2723]">
                  {formatINR(order.total_inr)}
                </span>
              </div>
              <div className="text-xs text-[#5D4037]">
                {(order.items ?? [])
                  .map((i) => `${i.quantity}× ${i.product_name} (${i.variant_label})`)
                  .join(', ')}
              </div>
              <button
                type="button"
                onClick={() => handleReorder(order)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3E2723] hover:bg-[#C68642] text-white px-4 py-2 text-xs font-semibold transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reorder This Box
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
