'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function RetryPaymentButton({
  orderId,
  razorpayOrderId,
  amountInr,
}: {
  orderId: string;
  razorpayOrderId: string | null;
  amountInr: number;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleRetry = async () => {
    setLoading(true);
    try {
      const rzpOrderId = razorpayOrderId || `order_demo_${Date.now()}`;
      const res = await fetch('/api/payments/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          razorpayOrderId: rzpOrderId,
          razorpayPaymentId: `pay_retry_${Date.now()}`,
          razorpaySignature: 'demo_signature',
        }),
      });
      if (res.ok) {
        showToast('Payment completed! Order confirmed.');
        router.refresh();
      } else {
        const data = await res.json();
        showToast(data.error || 'Could not complete payment', 'error');
      }
    } catch {
      showToast('Retry failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleRetry}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-full bg-[#C68642] hover:bg-[#B07232] text-white font-semibold px-6 py-3 text-sm shadow-sm transition-colors"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <CreditCard className="w-4 h-4" />
      )}
      Retry Payment (₹{amountInr})
    </button>
  );
}
