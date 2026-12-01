'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Sparkles } from 'lucide-react';
import type { Product } from '@/types/database';
import { formatINR } from '@/lib/config';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const variants = product.variants ?? [];
  const lowestPrice =
    variants.length > 0
      ? Math.min(...variants.map((v) => v.price_inr))
      : 480;
  const defaultVariant = variants.find((v) => v.in_stock) ?? variants[0];

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product.in_stock || !defaultVariant) return;
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      imageUrl: product.image_url,
      variantId: defaultVariant.id,
      variantLabel: defaultVariant.label,
      unitPriceInr: defaultVariant.price_inr,
      quantity: 1,
    });
    showToast(`Added ${product.name} (${defaultVariant.label}) to box`);
  };

  return (
    <div className="group bg-white rounded-3xl overflow-hidden border border-[#3E2723]/10 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EBDD] block"
      >
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
            !product.in_stock ? 'opacity-50 grayscale-[40%]' : ''
          }`}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.is_eggless && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-700 text-white shadow-xs">
              100% Eggless
            </span>
          )}
          {product.is_bestseller && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#C68642] text-white shadow-xs">
              <Sparkles className="w-3 h-3" />
              Bestseller
            </span>
          )}
        </div>

        {!product.in_stock && (
          <div className="absolute inset-0 bg-[#2C1814]/55 flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-[#FFF8F0] text-[#3E2723] text-xs font-bold uppercase tracking-wider shadow">
              Sold Out for the Day
            </span>
          </div>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex flex-wrap gap-1.5 mb-2">
          {product.tags
            .filter((t) => t !== 'Bestseller' && t !== 'Eggless')
            .slice(0, 2)
            .map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#FFF8F0] text-[#795548] border border-[#3E2723]/10"
              >
                {tag}
              </span>
            ))}
        </div>

        <Link href={`/products/${product.slug}`}>
          <h3 className="font-serif text-lg font-bold text-[#3E2723] group-hover:text-[#C68642] transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm text-[#5D4037] line-clamp-2 flex-1">
          {product.short_description}
        </p>

        <div className="mt-4 pt-3.5 border-t border-[#3E2723]/10 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-[#795548] block">
              Starting from
            </span>
            <span className="font-bold text-base text-[#3E2723]">
              {formatINR(lowestPrice)}
            </span>
          </div>

          {product.in_stock && defaultVariant ? (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3E2723] hover:bg-[#C68642] text-[#FFF8F0] px-4 py-2 text-xs font-semibold transition-colors shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Quick Add
            </button>
          ) : (
            <Link
              href={`/products/${product.slug}`}
              className="text-xs font-semibold text-[#795548] hover:text-[#3E2723] underline"
            >
              View Details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
