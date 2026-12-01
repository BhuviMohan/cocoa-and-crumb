'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { formatINR } from '@/lib/config';

export function CartDrawer() {
  const {
    items,
    isOpen,
    subtotalInr,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#2C1814]/50 backdrop-blur-xs"
        onClick={closeCart}
      />

      {/* Panel */}
      <div className="relative w-full max-w-md bg-[#FFF8F0] h-full shadow-2xl flex flex-col z-10">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#3E2723]/10 bg-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#C68642]" />
            <h2 className="font-serif text-xl font-bold text-[#3E2723]">
              Your Brownie Box
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="p-2 rounded-full hover:bg-[#F5EBDD] text-[#3E2723]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-[#F5EBDD] mx-auto flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#C68642]" />
              </div>
              <p className="font-serif text-lg font-semibold text-[#3E2723]">
                Your box is empty
              </p>
              <p className="text-sm text-[#795548] mt-1">
                Pick some freshly baked Belgian chocolate brownies to get started.
              </p>
              <Link
                href="/menu"
                onClick={closeCart}
                className="mt-5 inline-flex items-center gap-2 bg-[#3E2723] text-[#FFF8F0] px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#2C1814] transition-colors"
              >
                Explore Menu
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.variantId}-${item.boxMessage || ''}`}
                className="flex gap-3.5 bg-white p-3.5 rounded-2xl border border-[#3E2723]/10 shadow-xs"
              >
                <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F5EBDD]">
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/products/${item.productSlug}`}
                        onClick={closeCart}
                        className="font-serif font-semibold text-sm text-[#3E2723] hover:text-[#C68642] line-clamp-1"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-[#795548]">
                        {item.variantLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        removeItem(item.variantId, item.boxMessage)
                      }
                      aria-label={`Remove ${item.productName}`}
                      className="text-[#795548] hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {item.boxMessage && (
                    <p className="mt-1 text-xs italic text-[#5D4037] bg-[#FFF8F0] px-2 py-1 rounded-lg border border-[#C68642]/25">
                      Note: &ldquo;{item.boxMessage}&rdquo;
                    </p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#3E2723]/15 bg-[#FFF8F0]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.variantId,
                            item.boxMessage,
                            item.quantity - 1
                          )
                        }
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#3E2723] hover:bg-[#F5EBDD] rounded-l-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-[#3E2723]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.variantId,
                            item.boxMessage,
                            item.quantity + 1
                          )
                        }
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#3E2723] hover:bg-[#F5EBDD] rounded-r-full"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="font-semibold text-sm text-[#3E2723]">
                      {formatINR(item.unitPriceInr * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#3E2723]/10 bg-white px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#5D4037]">Subtotal</span>
              <span className="font-bold text-lg text-[#3E2723]">
                {formatINR(subtotalInr)}
              </span>
            </div>
            <p className="text-xs text-[#795548]">
              Delivery fee &amp; coupon discounts calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#C68642] hover:bg-[#B07232] text-white font-semibold py-3.5 px-6 shadow-md transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
