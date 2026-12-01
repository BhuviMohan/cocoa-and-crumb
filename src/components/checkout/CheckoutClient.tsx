'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Truck,
  Store,
  Tag,
  CreditCard,
  Banknote,
  Calendar,
  Clock,
  Lock,
  ShoppingBag,
  Loader2,
} from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { SITE_CONFIG, formatINR } from '@/lib/config';
import type { BlockedDate, DeliverySlot } from '@/types/database';

interface CheckoutConfig {
  settings: {
    is_shop_open: boolean;
    delivery_charge_inr: number;
    free_delivery_threshold_inr: number;
    min_lead_time_days: number;
    daily_order_capacity: number;
    whatsapp_number: string;
    delivery_areas: string;
  };
  earliestDate: string;
  slots: DeliverySlot[];
  blockedDates: BlockedDate[];
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: () => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutClient() {
  const router = useRouter();
  const { items, subtotalInr, clearCart } = useCart();
  const { showToast } = useToast();

  const [config, setConfig] = useState<CheckoutConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);

  // Form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPincode, setDeliveryPincode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod'>('razorpay');
  const [notes, setNotes] = useState('');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountInr: number;
  } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/checkout/config')
      .then((r) => r.json())
      .then((data: CheckoutConfig) => {
        setConfig(data);
        setDeliveryDate(data.earliestDate);
        if (data.slots.length > 0) {
          setDeliverySlot(data.slots[0].label);
        }
      })
      .catch(() => {
        showToast('Could not load delivery slots', 'error');
      })
      .finally(() => setLoadingConfig(false));
  }, [showToast]);

  const blockedReason = useMemo(() => {
    if (!config || !deliveryDate) return null;
    const found = config.blockedDates.find((b) => b.blocked_date === deliveryDate);
    return found ? found.reason || 'This date is unavailable.' : null;
  }, [config, deliveryDate]);

  const deliveryFeeInr = useMemo(() => {
    if (!config || fulfillmentType === 'pickup' || subtotalInr === 0) return 0;
    return subtotalInr >= config.settings.free_delivery_threshold_inr
      ? 0
      : config.settings.delivery_charge_inr;
  }, [config, fulfillmentType, subtotalInr]);

  const discountInr = appliedCoupon?.discountInr ?? 0;
  const totalInr = Math.max(0, subtotalInr + deliveryFeeInr - discountInr);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponInput.trim(),
          subtotalInr,
          fulfillmentType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Invalid coupon', 'error');
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({
          code: data.coupon.code,
          discountInr: data.discountInr,
        });
        showToast(`Coupon ${data.coupon.code} applied! Saved ${formatINR(data.discountInr)}`);
      }
    } catch {
      showToast('Failed to validate coupon', 'error');
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }
    if (blockedReason) {
      showToast(blockedReason, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          fulfillmentType,
          deliveryAddress,
          deliveryPincode,
          deliveryDate,
          deliverySlot,
          couponCode: appliedCoupon?.code || '',
          paymentMethod,
          notes,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
            boxMessage: i.boxMessage,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not place order', 'error');
        setSubmitting(false);
        return;
      }

      const orderId: string = data.order.id;

      // Cash on Delivery
      if (data.paymentMode === 'cod') {
        clearCart();
        router.push(`/orders/${orderId}/confirmation`);
        return;
      }

      // Demo Razorpay mode (when Razorpay keys are not set in .env)
      if (data.paymentMode === 'razorpay_demo') {
        const verifyRes = await fetch('/api/payments/razorpay/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId,
            razorpayOrderId: data.razorpay.orderId,
            razorpayPaymentId: `pay_demo_${Date.now()}`,
            razorpaySignature: 'demo_signature',
          }),
        });
        if (verifyRes.ok) {
          clearCart();
          router.push(`/orders/${orderId}/confirmation`);
        } else {
          showToast('Demo payment verification failed', 'error');
          setSubmitting(false);
        }
        return;
      }

      // Live Razorpay Checkout
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        showToast('Payment gateway failed to load. Order saved as pending.', 'error');
        router.push(`/orders/${orderId}/confirmation`);
        return;
      }

      const rzp = new window.Razorpay({
        key: data.razorpay.keyId,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        name: SITE_CONFIG.brandName,
        description: `Order ${data.order.order_number}`,
        order_id: data.razorpay.orderId,
        prefill: {
          name: customerName,
          contact: customerPhone,
          email: customerEmail || undefined,
        },
        theme: { color: '#3E2723' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch('/api/payments/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            }),
          });
          if (verifyRes.ok) {
            clearCart();
            router.push(`/orders/${orderId}/confirmation`);
          } else {
            showToast('Payment verification failed. You can retry on the next page.', 'error');
            router.push(`/orders/${orderId}/confirmation`);
          }
        },
        modal: {
          ondismiss: () => {
            showToast('Payment was cancelled. Your order is saved as pending.', 'info');
            router.push(`/orders/${orderId}/confirmation`);
          },
        },
      });

      rzp.on('payment.failed', () => {
        showToast('Payment failed. You can retry from your order page.', 'error');
        router.push(`/orders/${orderId}/confirmation`);
      });

      rzp.open();
    } catch {
      showToast('Something went wrong. Please try again.', 'error');
      setSubmitting(false);
    }
  };

  if (loadingConfig) {
    return (
      <div className="py-16 text-center text-[#5D4037]">
        <Loader2 className="w-7 h-7 animate-spin mx-auto mb-3 text-[#C68642]" />
        Loading checkout details...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-10 text-center border border-[#3E2723]/10 max-w-lg mx-auto">
        <ShoppingBag className="w-10 h-10 text-[#C68642] mx-auto mb-3" />
        <h2 className="font-serif text-2xl font-bold text-[#3E2723]">
          Your brownie box is empty
        </h2>
        <p className="text-sm text-[#5D4037] mt-1">
          Add some freshly baked brownies before heading to checkout.
        </p>
        <Link
          href="/menu"
          className="mt-5 inline-flex items-center justify-center rounded-full bg-[#3E2723] text-[#FFF8F0] px-6 py-3 text-sm font-semibold"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
    >
      {/* Left: Form */}
      <div className="lg:col-span-7 space-y-6">
        {config && !config.settings.is_shop_open && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
            The bakery is currently closed for new orders. Please check back soon!
          </div>
        )}

        {/* Contact Details */}
        <section className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#3E2723]">
            1. Your Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-[#5D4037] mb-1">
                Full Name *
              </label>
              <input
                id="name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Riya Sharma"
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-[#5D4037] mb-1">
                WhatsApp / Mobile Number *
              </label>
              <input
                id="phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Email (optional, for order receipt)
            </label>
            <input
              id="email"
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="riya@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
            />
          </div>
        </section>

        {/* Delivery / Pickup */}
        <section className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#3E2723]">
            2. Delivery or Self-Pickup
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setFulfillmentType('delivery')}
              className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl border text-sm font-semibold transition-all ${
                fulfillmentType === 'delivery'
                  ? 'border-[#C68642] bg-[#FFF8F0] text-[#3E2723] ring-2 ring-[#C68642]/30'
                  : 'border-[#3E2723]/15 text-[#5D4037]'
              }`}
            >
              <Truck className="w-4 h-4 text-[#C68642]" />
              Home Delivery
            </button>
            <button
              type="button"
              onClick={() => setFulfillmentType('pickup')}
              className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl border text-sm font-semibold transition-all ${
                fulfillmentType === 'pickup'
                  ? 'border-[#C68642] bg-[#FFF8F0] text-[#3E2723] ring-2 ring-[#C68642]/30'
                  : 'border-[#3E2723]/15 text-[#5D4037]'
              }`}
            >
              <Store className="w-4 h-4 text-[#C68642]" />
              Self-Pickup (Free)
            </button>
          </div>

          {fulfillmentType === 'delivery' ? (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-[#795548]">
                Delivering across: {config?.settings.delivery_areas}
              </p>
              <div>
                <label htmlFor="address" className="block text-xs font-semibold text-[#5D4037] mb-1">
                  Full Delivery Address *
                </label>
                <textarea
                  id="address"
                  rows={2}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Flat / House No, Building, Street, Landmark"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
                />
              </div>
              <div className="max-w-xs">
                <label htmlFor="pincode" className="block text-xs font-semibold text-[#5D4037] mb-1">
                  6-Digit Pincode *
                </label>
                <input
                  id="pincode"
                  type="text"
                  required
                  maxLength={6}
                  value={deliveryPincode}
                  onChange={(e) => setDeliveryPincode(e.target.value)}
                  placeholder="560038"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
                />
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#FFF8F0] border border-[#C68642]/30 text-xs text-[#5D4037]">
              <strong className="text-[#3E2723] block mb-0.5">
                Pickup Address:
              </strong>
              {SITE_CONFIG.pickupAddress}
            </div>
          )}

          {/* Date & Time Slot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label
                htmlFor="delivery-date"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#5D4037] mb-1"
              >
                <Calendar className="w-3.5 h-3.5 text-[#C68642]" />
                {fulfillmentType === 'delivery' ? 'Delivery Date *' : 'Pickup Date *'}
              </label>
              <input
                id="delivery-date"
                type="date"
                required
                min={config?.earliestDate}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
              />
              {blockedReason && (
                <p className="text-xs text-red-600 mt-1">{blockedReason}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="delivery-slot"
                className="flex items-center gap-1.5 text-xs font-semibold text-[#5D4037] mb-1"
              >
                <Clock className="w-3.5 h-3.5 text-[#C68642]" />
                Preferred Time Slot *
              </label>
              <select
                id="delivery-slot"
                required
                value={deliverySlot}
                onChange={(e) => setDeliverySlot(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
              >
                {config?.slots.map((slot) => (
                  <option key={slot.id} value={slot.label}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="block text-xs font-semibold text-[#5D4037] mb-1">
              Delivery / Baking Instructions (optional)
            </label>
            <input
              id="notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Please call upon arrival at gate"
              className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 bg-[#FFF8F0]/50 text-sm focus:outline-none focus:ring-2 focus:ring-[#C68642]"
            />
          </div>
        </section>

        {/* Payment Method */}
        <section className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#3E2723]">
            3. Payment Method
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('razorpay')}
              className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all ${
                paymentMethod === 'razorpay'
                  ? 'border-[#C68642] bg-[#FFF8F0] ring-2 ring-[#C68642]/30'
                  : 'border-[#3E2723]/15'
              }`}
            >
              <CreditCard className="w-5 h-5 text-[#C68642] shrink-0 mt-0.5" />
              <div>
                <span className="block text-sm font-bold text-[#3E2723]">
                  UPI / Cards / Netbanking
                </span>
                <span className="block text-xs text-[#795548] mt-0.5">
                  Instant &amp; secure via Razorpay
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`flex items-start gap-3 p-4 rounded-2xl border text-left transition-all ${
                paymentMethod === 'cod'
                  ? 'border-[#C68642] bg-[#FFF8F0] ring-2 ring-[#C68642]/30'
                  : 'border-[#3E2723]/15'
              }`}
            >
              <Banknote className="w-5 h-5 text-[#C68642] shrink-0 mt-0.5" />
              <div>
                <span className="block text-sm font-bold text-[#3E2723]">
                  Cash / UPI on Delivery
                </span>
                <span className="block text-xs text-[#795548] mt-0.5">
                  Pay when your brownies arrive
                </span>
              </div>
            </button>
          </div>
        </section>
      </div>

      {/* Right: Summary */}
      <aside className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-sm space-y-5 lg:sticky lg:top-24">
        <h2 className="font-serif text-xl font-bold text-[#3E2723]">
          Order Summary
        </h2>

        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
          {items.map((item) => (
            <div
              key={`${item.variantId}-${item.boxMessage || ''}`}
              className="flex justify-between gap-3 text-sm"
            >
              <div>
                <p className="font-semibold text-[#3E2723]">
                  {item.quantity} × {item.productName}
                </p>
                <p className="text-xs text-[#795548]">{item.variantLabel}</p>
                {item.boxMessage && (
                  <p className="text-xs italic text-[#C68642]">
                    Note: &ldquo;{item.boxMessage}&rdquo;
                  </p>
                )}
              </div>
              <span className="font-semibold text-[#3E2723] shrink-0">
                {formatINR(item.unitPriceInr * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Coupon */}
        <div className="pt-3 border-t border-[#3E2723]/10">
          <label htmlFor="coupon" className="block text-xs font-semibold text-[#5D4037] mb-1.5">
            Have a coupon? (Try <code className="text-[#C68642]">FIRST10</code>)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-[#795548] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter code"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#C68642]"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyCoupon}
              disabled={applyingCoupon}
              className="px-4 py-2 rounded-xl bg-[#F5EBDD] hover:bg-[#EBD9C1] text-[#3E2723] text-xs font-bold transition-colors"
            >
              {applyingCoupon ? '...' : 'Apply'}
            </button>
          </div>
        </div>

        {/* Totals */}
        <div className="pt-3 border-t border-[#3E2723]/10 space-y-2 text-sm">
          <div className="flex justify-between text-[#5D4037]">
            <span>Subtotal</span>
            <span>{formatINR(subtotalInr)}</span>
          </div>
          <div className="flex justify-between text-[#5D4037]">
            <span>
              {fulfillmentType === 'pickup' ? 'Self-Pickup' : 'Delivery Fee'}
            </span>
            <span>
              {deliveryFeeInr === 0 ? (
                <span className="text-emerald-700 font-semibold">FREE</span>
              ) : (
                formatINR(deliveryFeeInr)
              )}
            </span>
          </div>
          {discountInr > 0 && (
            <div className="flex justify-between text-emerald-700 font-semibold">
              <span>Discount ({appliedCoupon?.code})</span>
              <span>−{formatINR(discountInr)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-bold text-[#3E2723] pt-2 border-t border-[#3E2723]/10">
            <span>Total</span>
            <span>{formatINR(totalInr)}</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || (config ? !config.settings.is_shop_open : false)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C68642] hover:bg-[#B07232] disabled:opacity-50 text-white font-semibold py-3.5 px-6 shadow-md transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              {paymentMethod === 'cod'
                ? `Place COD Order (${formatINR(totalInr)})`
                : `Pay ${formatINR(totalInr)} & Place Order`}
            </>
          )}
        </button>
      </aside>
    </form>
  );
}
