import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
      <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
        404 — Crumb Not Found
      </p>
      <h1 className="font-serif text-4xl font-bold text-[#3E2723]">
        Oops! This batch isn&apos;t in the oven.
      </h1>
      <p className="text-sm text-[#5D4037]">
        The page you&apos;re looking for might have been moved or eaten!
      </p>
      <div className="pt-2">
        <Link
          href="/menu"
          className="inline-flex items-center justify-center rounded-full bg-[#3E2723] text-[#FFF8F0] px-6 py-3 text-sm font-semibold hover:bg-[#C68642] transition-colors"
        >
          Back to Brownie Menu
        </Link>
      </div>
    </div>
  );
}
