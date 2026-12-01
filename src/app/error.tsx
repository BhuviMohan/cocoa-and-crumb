'use client';

import React from 'react';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
      <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
        Something Went Wrong
      </p>
      <h1 className="font-serif text-3xl font-bold text-[#3E2723]">
        We hit a small kitchen hiccup.
      </h1>
      <p className="text-sm text-[#5D4037]">
        Please try refreshing the page. Your cart is safely saved.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="inline-flex items-center justify-center rounded-full bg-[#3E2723] text-[#FFF8F0] px-6 py-3 text-sm font-semibold hover:bg-[#C68642] transition-colors"
      >
        Try Again
      </button>
    </div>
  );
}
