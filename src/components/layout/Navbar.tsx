'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Menu, X, User, PackageSearch } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { SITE_CONFIG } from '@/lib/config';

export function Navbar() {
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/menu', label: 'Menu' },
    { href: '/track', label: 'Track Order' },
    { href: '/bulk-orders', label: 'Bulk & Gifting' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFF8F0]/95 backdrop-blur border-b border-[#3E2723]/10 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#3E2723] group"
        >
          <span className="w-9 h-9 rounded-full bg-[#3E2723] text-[#FFF8F0] flex items-center justify-center font-serif font-bold text-lg shadow-sm group-hover:bg-[#C68642] transition-colors">
            C
          </span>
          <div>
            <span className="font-serif font-bold text-lg sm:text-xl tracking-tight block leading-none">
              {SITE_CONFIG.brandName}
            </span>
            <span className="text-[11px] text-[#795548] hidden sm:block">
              Small-Batch Home Bakery
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5D4037]"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-[#3E2723] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/account"
            aria-label="My Orders"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#5D4037] hover:text-[#3E2723] px-3 py-2 rounded-full hover:bg-[#F5EBDD] transition-colors"
          >
            <User className="w-4 h-4" />
            <span>My Orders</span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart with ${totalItems} items`}
            className="relative inline-flex items-center gap-2 bg-[#3E2723] hover:bg-[#2C1814] text-[#FFF8F0] px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-sm"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#C68642] text-white text-xs font-bold">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-full text-[#3E2723] hover:bg-[#F5EBDD]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#3E2723]/10 bg-[#FFF8F0] px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-base font-medium text-[#3E2723] hover:bg-[#F5EBDD]"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/account"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-base font-medium text-[#3E2723] hover:bg-[#F5EBDD]"
          >
            <PackageSearch className="w-4 h-4" />
            My Orders (OTP Login)
          </Link>
        </div>
      )}
    </header>
  );
}
