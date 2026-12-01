import React from 'react';
import type { Metadata } from 'next';
import { getCategories, getProducts, getSettings } from '@/lib/data/repository';
import { MenuGrid } from '@/components/menu/MenuGrid';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Brownie Menu',
  description:
    'Browse small-batch Belgian dark fudge, Nutella stuffed, Kashmiri walnut, and 100% eggless brownies in boxes of 4, 6, and 12.',
};

export default async function MenuPage() {
  const [categories, products, settings] = await Promise.all([
    getCategories(),
    getProducts(),
    getSettings(),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="max-w-2xl mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
          Freshly Baked in Small Batches
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723] mt-1">
          The Brownie Menu
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5D4037]">
          Available in boxes of 4, 6, and 12. Orders require{' '}
          {settings.min_lead_time_days}–2 days notice so every square is baked
          fresh just for you.
        </p>
      </div>

      <MenuGrid categories={categories} products={products} />
    </div>
  );
}
