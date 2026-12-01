'use client';

import React from 'react';
import { Printer } from 'lucide-react';

export function PrintSlipButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full bg-[#3E2723] text-white px-5 py-2.5 text-xs font-semibold no-print"
    >
      <Printer className="w-4 h-4" />
      Print / Save PDF
    </button>
  );
}
