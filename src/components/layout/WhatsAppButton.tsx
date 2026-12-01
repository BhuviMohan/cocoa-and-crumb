'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { SITE_CONFIG, buildWhatsAppLink } from '@/lib/config';

export function WhatsAppButton() {
  const href = buildWhatsAppLink(
    SITE_CONFIG.whatsappNumber,
    `Hi ${SITE_CONFIG.brandName}! I'd like to order some fresh brownies.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white px-4 py-3 shadow-xl font-semibold text-sm transition-transform hover:scale-105 active:scale-95 no-print"
    >
      <MessageCircle className="w-5 h-5 fill-white" />
      <span className="hidden sm:inline">Order on WhatsApp</span>
    </a>
  );
}
