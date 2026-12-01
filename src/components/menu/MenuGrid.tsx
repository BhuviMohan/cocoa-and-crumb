'use client';

import React, { useMemo, useState } from 'react';
import { Search, Leaf, Sparkles } from 'lucide-react';
import type { Category, Product } from '@/types/database';
import { ProductCard } from '@/components/products/ProductCard';

interface MenuGridProps {
  categories: Category[];
  products: Product[];
}

export function MenuGrid({ categories, products }: MenuGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [egglessOnly, setEgglessOnly] = useState(false);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category_id !== selectedCategory) {
        return false;
      }
      if (egglessOnly && !p.is_eggless) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.short_description} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, selectedCategory, egglessOnly, search]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#3E2723]/10 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#795548] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brownies (e.g. Nutella, Walnut, Eggless)..."
              aria-label="Search brownies"
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FFF8F0] border border-[#3E2723]/15 text-sm text-[#3E2723] placeholder:text-[#795548]/70 focus:outline-none focus:ring-2 focus:ring-[#C68642]"
            />
          </div>

          {/* Eggless toggle */}
          <button
            type="button"
            onClick={() => setEgglessOnly((v) => !v)}
            aria-pressed={egglessOnly}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition-colors ${
              egglessOnly
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-[#FFF8F0] text-[#3E2723] border-[#3E2723]/15 hover:bg-[#F5EBDD]'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            100% Eggless Only
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Brownie categories">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#3E2723] text-[#FFF8F0]'
                : 'bg-[#FFF8F0] text-[#5D4037] hover:bg-[#F5EBDD]'
            }`}
          >
            All Brownies
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#3E2723] text-[#FFF8F0]'
                  : 'bg-[#FFF8F0] text-[#5D4037] hover:bg-[#F5EBDD]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#3E2723]/10">
          <Sparkles className="w-8 h-8 text-[#C68642] mx-auto mb-3" />
          <p className="font-serif text-xl font-bold text-[#3E2723]">
            No brownies match your filter
          </p>
          <p className="text-sm text-[#795548] mt-1">
            Try clearing your search or switching categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setEgglessOnly(false);
              setSearch('');
            }}
            className="mt-4 px-5 py-2 rounded-full bg-[#3E2723] text-[#FFF8F0] text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
