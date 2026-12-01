import React from 'react';
import type { Metadata } from 'next';
import { CheckoutClient } from '@/components/checkout/CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your fresh brownie order for delivery or self-pickup.',
};

export default function CheckoutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
          Almost There
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723] mt-1">
          Checkout
        </h1>
      </div>

      <CheckoutClient />
    </div>
  );
}
