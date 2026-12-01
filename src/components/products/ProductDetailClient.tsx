'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  ShoppingBag,
  Plus,
  Minus,
  ShieldAlert,
  Leaf,
  Gift,
  Check,
} from 'lucide-react';
import type { Product } from '@/types/database';
import { formatINR } from '@/lib/config';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/components/providers/ToastProvider';

export function ProductDetailClient({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const gallery =
    product.gallery_urls && product.gallery_urls.length > 0
      ? product.gallery_urls
      : [product.image_url];
  const [activeImage, setActiveImage] = useState(gallery[0]);

  const variants = product.variants ?? [];
  const defaultVar = variants.find((v) => v.in_stock) ?? variants[0];
  const [selectedVariantId, setSelectedVariantId] = useState(
    defaultVar?.id ?? ''
  );
  const [quantity, setQuantity] = useState(1);
  const [boxMessage, setBoxMessage] = useState('');

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? defaultVar;

  const isAvailable =
    product.in_stock && Boolean(selectedVariant && selectedVariant.in_stock);

  const handleAddToCart = () => {
    if (!isAvailable || !selectedVariant) return;
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      imageUrl: product.image_url,
      variantId: selectedVariant.id,
      variantLabel: selectedVariant.label,
      unitPriceInr: selectedVariant.price_inr,
      quantity,
      boxMessage: boxMessage.trim() || undefined,
    });
    showToast(
      `Added ${quantity} × ${product.name} (${selectedVariant.label}) to your box`
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* Gallery */}
      <div className="lg:col-span-6 space-y-4">
        <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-[#F5EBDD] border border-[#3E2723]/10 shadow-md">
          <Image
            src={activeImage}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {!product.in_stock && (
            <div className="absolute inset-0 bg-[#2C1814]/60 flex items-center justify-center">
              <span className="px-5 py-2 rounded-full bg-[#FFF8F0] text-[#3E2723] text-sm font-bold uppercase tracking-wider">
                Sold Out for the Day
              </span>
            </div>
          )}
        </div>

        {gallery.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {gallery.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActiveImage(url)}
                className={`relative w-20 h-20 rounded-2xl overflow-hidden border-2 shrink-0 ${
                  activeImage === url
                    ? 'border-[#C68642]'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <Image
                  src={url}
                  alt={`${product.name} view ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details & Configurator */}
      <div className="lg:col-span-6 space-y-6">
        <div>
          <div className="flex flex-wrap gap-2 mb-3">
            {product.is_eggless && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-700 text-white">
                <Leaf className="w-3.5 h-3.5" />
                100% Eggless
              </span>
            )}
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F5EBDD] text-[#5D4037]"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723]">
            {product.name}
          </h1>

          {selectedVariant && (
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-[#3E2723]">
                {formatINR(selectedVariant.price_inr)}
              </span>
              {selectedVariant.compare_at_inr && (
                <span className="text-base text-[#795548] line-through">
                  {formatINR(selectedVariant.compare_at_inr)}
                </span>
              )}
              <span className="text-xs text-[#795548]">
                ({selectedVariant.pieces} generous squares)
              </span>
            </div>
          )}

          <p className="mt-4 text-[#5D4037] leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Variant Selector */}
        {variants.length > 0 && (
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#5D4037] mb-2.5">
              Choose Box Size
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {variants.map((variant) => {
                const active = variant.id === selectedVariant?.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={!variant.in_stock}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`relative p-3 rounded-2xl border text-left transition-all ${
                      active
                        ? 'border-[#C68642] bg-[#FFF8F0] ring-2 ring-[#C68642]/30'
                        : 'border-[#3E2723]/15 bg-white hover:border-[#3E2723]/35'
                    } ${!variant.in_stock ? 'opacity-45 cursor-not-allowed' : ''}`}
                  >
                    {active && (
                      <Check className="w-4 h-4 text-[#C68642] absolute top-2.5 right-2.5" />
                    )}
                    <span className="block text-sm font-bold text-[#3E2723]">
                      {variant.label}
                    </span>
                    <span className="block text-xs text-[#5D4037] mt-0.5">
                      {formatINR(variant.price_inr)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Optional Message on Box */}
        <div>
          <label
            htmlFor="box-message"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5D4037] mb-2"
          >
            <Gift className="w-3.5 h-3.5 text-[#C68642]" />
            Optional Message on Box (Free)
          </label>
          <input
            id="box-message"
            type="text"
            maxLength={80}
            value={boxMessage}
            onChange={(e) => setBoxMessage(e.target.value)}
            placeholder='e.g. "Happy Birthday Riya!"'
            className="w-full px-4 py-3 rounded-2xl bg-white border border-[#3E2723]/15 text-sm text-[#3E2723] placeholder:text-[#795548]/60 focus:outline-none focus:ring-2 focus:ring-[#C68642]"
          />
        </div>

        {/* Quantity + Add to Cart */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="inline-flex items-center justify-between sm:justify-center rounded-full border border-[#3E2723]/20 bg-white px-2 py-1.5">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="p-2 rounded-full hover:bg-[#F5EBDD] text-[#3E2723]"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-5 text-sm font-bold text-[#3E2723]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
              aria-label="Increase quantity"
              className="p-2 rounded-full hover:bg-[#F5EBDD] text-[#3E2723]"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={handleAddToCart}
            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-7 font-semibold text-sm shadow-md transition-all ${
              isAvailable
                ? 'bg-[#3E2723] hover:bg-[#C68642] text-white cursor-pointer'
                : 'bg-[#3E2723]/25 text-[#3E2723]/60 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {isAvailable && selectedVariant
              ? `Add to Box — ${formatINR(selectedVariant.price_inr * quantity)}`
              : 'Currently Sold Out'}
          </button>
        </div>

        {/* Ingredients & Allergens */}
        <div className="rounded-3xl bg-white p-5 border border-[#3E2723]/10 space-y-3 text-sm">
          <div>
            <h2 className="font-serif font-bold text-[#3E2723]">
              Ingredients
            </h2>
            <p className="text-xs text-[#5D4037] mt-1 leading-relaxed">
              {product.ingredients}
            </p>
          </div>
          <div className="pt-3 border-t border-[#3E2723]/10 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-[#C68642] shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-xs text-[#3E2723]">
                Allergen Info:{' '}
              </span>
              <span className="text-xs text-[#5D4037]">{product.allergens}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
