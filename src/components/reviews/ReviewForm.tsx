'use client';

import React, { useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { useToast } from '@/components/providers/ToastProvider';

export function ReviewForm() {
  const { showToast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not submit review', 'error');
      } else {
        showToast(data.message || 'Review submitted for approval!');
        setCustomerName('');
        setComment('');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-4 max-w-xl mx-auto mt-10"
    >
      <h3 className="font-serif text-xl font-bold text-[#3E2723]">
        Tried our brownies? Leave a note!
      </h3>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            aria-label={`Rate ${star} stars`}
            className="p-1"
          >
            <Star
              className={`w-5 h-5 ${
                star <= rating
                  ? 'fill-[#C68642] text-[#C68642]'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
      <input
        type="text"
        required
        placeholder="Your name"
        value={customerName}
        onChange={(e) => setCustomerName(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
      />
      <textarea
        required
        rows={2}
        placeholder="Tell us what you loved..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-[#3E2723]/20 text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-full bg-[#3E2723] text-white px-5 py-2.5 text-xs font-semibold"
      >
        {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
        Submit Review
      </button>
    </form>
  );
}
