'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { CartItem } from '@/types/database';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotalInr: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (variantId: string, boxMessage: string | undefined, qty: number) => void;
  removeItem: (variantId: string, boxMessage?: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'cocoa_crumb_cart_v1';
const CartContext = createContext<CartContextValue | null>(null);

function itemKey(variantId: string, boxMessage?: string): string {
  return `${variantId}::${(boxMessage || '').trim()}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(JSON.parse(saved) as CartItem[]);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((newItem: CartItem) => {
    setItems((prev) => {
      const key = itemKey(newItem.variantId, newItem.boxMessage);
      const existingIdx = prev.findIndex(
        (i) => itemKey(i.variantId, i.boxMessage) === key
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + newItem.quantity,
        };
        return updated;
      }
      return [...prev, newItem];
    });
    setIsOpen(true);
  }, []);

  const updateQuantity = useCallback(
    (variantId: string, boxMessage: string | undefined, qty: number) => {
      const key = itemKey(variantId, boxMessage);
      setItems((prev) => {
        if (qty <= 0) {
          return prev.filter((i) => itemKey(i.variantId, i.boxMessage) !== key);
        }
        return prev.map((i) =>
          itemKey(i.variantId, i.boxMessage) === key ? { ...i, quantity: qty } : i
        );
      });
    },
    []
  );

  const removeItem = useCallback((variantId: string, boxMessage?: string) => {
    const key = itemKey(variantId, boxMessage);
    setItems((prev) =>
      prev.filter((i) => itemKey(i.variantId, i.boxMessage) !== key)
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalInr = items.reduce(
    (sum, i) => sum + i.unitPriceInr * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalItems,
        subtotalInr,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
