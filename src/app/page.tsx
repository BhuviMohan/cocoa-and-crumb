import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Star,
  Sparkles,
  ChefHat,
  Truck,
  ShoppingBag,
  MessageCircle,
} from 'lucide-react';
import { InstagramIcon } from '@/components/icons/InstagramIcon';
import { getProducts, getReviews, getSettings } from '@/lib/data/repository';
import { ProductCard } from '@/components/products/ProductCard';
import { ReviewForm } from '@/components/reviews/ReviewForm';
import { SITE_CONFIG, buildWhatsAppLink } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [settings, bestsellers, reviews] = await Promise.all([
    getSettings(),
    getProducts({ onlyBestsellers: true }),
    getReviews(true),
  ]);

  const waHref = buildWhatsAppLink(
    settings.whatsapp_number,
    `Hi ${settings.brand_name}! I'd love to order a box of brownies.`
  );

  const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Bakery',
    name: settings.brand_name,
    description: settings.tagline,
    url: SITE_CONFIG.siteUrl,
    telephone: `+${settings.whatsapp_number}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'West Tambaram',
      postalCode: '600063',
      addressLocality: 'Chennai',
      addressRegion: 'TN',
      addressCountry: 'IN',
    },
    priceRange: '₹₹',
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      {/* Shop Closed Banner */}
      {!settings.is_shop_open && (
        <div className="bg-[#C68642] text-white text-center text-sm font-medium py-2.5 px-4">
          Our oven is resting today! You can browse the menu, and new orders
          will reopen soon.
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#2C1814] text-[#FFF8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6 z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C68642]/20 border border-[#C68642]/40 text-[#F3C892] text-xs font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Baked Fresh to Order in West Tambaram - 600063
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] text-white">
              Fudgy, Crinkle-Top{' '}
              <span className="text-[#C68642]">Artisan Brownies</span>
            </h1>

            <p className="text-base sm:text-lg text-[#FFF8F0]/80 max-w-xl leading-relaxed">
              {settings.tagline}. Handcrafted in small batches with 55% Belgian
              dark chocolate, cultured butter, and zero preservatives.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#C68642] hover:bg-[#B07232] text-white font-semibold px-7 py-3.5 shadow-lg transition-all hover:scale-[1.02]"
              >
                <span>Order Brownies</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/bulk-orders"
                className="inline-flex items-center gap-2 rounded-full border border-[#FFF8F0]/30 hover:bg-[#FFF8F0]/10 text-[#FFF8F0] font-semibold px-6 py-3.5 transition-colors"
              >
                Party &amp; Gift Boxes
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-[#FFF8F0]/75">
              <span>• Free delivery above ₹{settings.free_delivery_threshold_inr}</span>
              <span>• 100% Eggless options</span>
              <span>• {settings.min_lead_time_days}–2 days advance notice</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] rounded-3xl overflow-hidden shadow-2xl border border-[#FFF8F0]/15">
              <Image
                src="/images/hero-brownies.jpg"
                alt="Freshly baked Belgian dark chocolate brownies"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <ReviewForm />
      </section>

      {/* Bestsellers */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
              Customer Favorites
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723] mt-1">
              Our Bestselling Boxes
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3E2723] hover:text-[#C68642] transition-colors"
          >
            View full menu
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bestsellers.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <ReviewForm />
      </section>

      {/* How It Works */}
      <section className="bg-[#F5EBDD]/70 border-y border-[#3E2723]/10 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
              From Our Home Oven to Your Table
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723] mt-1">
              How It Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ShoppingBag,
                step: '01',
                title: 'Pick Your Box',
                desc: 'Choose your favourite flavours, box size (4, 6, or 12), and add a complimentary handwritten note.',
              },
              {
                icon: ChefHat,
                step: '02',
                title: 'We Bake Fresh',
                desc: 'With 1–2 days notice, we bake your batch fresh that morning using real Belgian couverture chocolate.',
              },
              {
                icon: Truck,
                step: '03',
                title: 'Delivered Warm',
                desc: 'Hand-delivered in your chosen slot, or ready for quick self-pickup from West Tambaram - 600063.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-3xl p-7 border border-[#3E2723]/10 shadow-xs relative"
              >
                <span className="font-serif text-4xl font-bold text-[#C68642]/25 absolute top-5 right-6">
                  {item.step}
                </span>
                <div className="w-12 h-12 rounded-2xl bg-[#FFF8F0] border border-[#C68642]/30 flex items-center justify-center text-[#C68642] mb-5">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#3E2723]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#5D4037] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <ReviewForm />
      </section>

      {/* Customer Reviews */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
            Sweet Words
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#3E2723] mt-1">
            Loved by Brownie Lovers
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 3).map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#C68642] mb-3">
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#C68642]" />
                  ))}
                </div>
                <p className="text-sm text-[#3E2723] leading-relaxed italic">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>
              <p className="mt-4 pt-3 border-t border-[#3E2723]/10 text-xs font-bold text-[#5D4037]">
                — {review.customer_name}
              </p>
            </div>
          ))}
        </div>

        <ReviewForm />
      </section>

      {/* Community / WhatsApp & Instagram CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        <div className="rounded-3xl bg-[#3E2723] text-[#FFF8F0] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="max-w-xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Planning a birthday, wedding favour, or office treat?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#FFF8F0]/80">
              Chat with us directly on WhatsApp or follow our daily bake stories
              on Instagram.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold px-6 py-3 text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
            <a
              href={`https://instagram.com/${settings.instagram_handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FFF8F0] hover:bg-[#F5EBDD] text-[#3E2723] font-semibold px-6 py-3 text-sm transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              @{settings.instagram_handle}
            </a>
          </div>
        </div>

        <ReviewForm />
      </section>
    </div>
  );
}
