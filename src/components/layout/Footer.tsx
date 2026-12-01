import React from 'react';
import Link from 'next/link';
import { MessageCircle, MapPin, Clock, Phone, Mail, ChefHat } from 'lucide-react';
import { InstagramIcon } from '@/components/icons/InstagramIcon';
import { SITE_CONFIG, buildWhatsAppLink } from '@/lib/config';

const FAQS = [
  {
    q: 'How far in advance should I order?',
    a: 'We bake everything fresh to order in small batches, so please place your order at least 1–2 days in advance.',
  },
  {
    q: 'Do you have 100% eggless brownies?',
    a: 'Yes! Our Eggless Belgian Chocolate Chunk brownie is 100% eggless and just as fudgy. We also bake eggless custom batches on request.',
  },
  {
    q: 'How should I store the brownies?',
    a: 'Store in an airtight container at room temperature for up to 3 days or refrigerate for 7 days. Warm for 12–15 seconds in the microwave before eating!',
  },
];

export function Footer() {
  const waHref = buildWhatsAppLink(
    SITE_CONFIG.whatsappNumber,
    `Hi ${SITE_CONFIG.brandName}! I have a question about ordering brownies.`
  );

  return (
    <footer className="bg-[#2C1814] text-[#FFF8F0] mt-16 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Brand & Contact */}
        <div>
          <h3 className="font-serif text-2xl font-bold text-white">
            {SITE_CONFIG.brandName}
          </h3>
          <p className="mt-2 text-sm text-[#FFF8F0]/75 leading-relaxed">
            {SITE_CONFIG.tagline}. Crafted in small batches from our home
            kitchen using Belgian couverture chocolate and zero preservatives.
          </p>

          <div className="mt-5 space-y-2 text-sm text-[#FFF8F0]/80">
            <p className="flex items-start gap-2">
              <ChefHat className="w-4 h-4 text-[#C68642] shrink-0 mt-0.5" />
              <span>Handler &amp; Baker: <strong className="text-white">{SITE_CONFIG.bakerName}</strong></span>
            </p>
            <p className="flex items-start gap-2">
              <Phone className="w-4 h-4 text-[#C68642] shrink-0 mt-0.5" />
              <a href={`tel:${SITE_CONFIG.ownerPhoneDisplay.replace(/\s+/g, '')}`} className="hover:text-[#C68642]">
                {SITE_CONFIG.ownerPhoneDisplay}
              </a>
            </p>
            <p className="flex items-start gap-2">
              <Mail className="w-4 h-4 text-[#C68642] shrink-0 mt-0.5" />
              <a href={`mailto:${SITE_CONFIG.ownerEmail}`} className="hover:text-[#C68642]">
                {SITE_CONFIG.ownerEmail}
              </a>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#C68642] shrink-0 mt-0.5" />
              <span>West Tambaram - 600063 • Delivering {SITE_CONFIG.defaultDeliveryAreas}</span>
            </p>
            <p className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-[#C68642] shrink-0 mt-0.5" />
              <span>Baked fresh daily • 11:00 AM – 9:00 PM</span>
            </p>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#C68642] hover:bg-[#B07232] text-white px-4 py-2 text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp Us
            </a>
            <a
              href={`https://instagram.com/${SITE_CONFIG.instagramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#FFF8F0]/25 hover:bg-[#FFF8F0]/10 text-[#FFF8F0] px-4 py-2 text-xs font-semibold transition-colors"
            >
              <InstagramIcon className="w-4 h-4" />
              @{SITE_CONFIG.instagramHandle}
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-serif text-lg font-semibold text-white">
            Quick Links
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm text-[#FFF8F0]/80">
            <li>
              <Link href="/menu" className="hover:text-[#C68642] transition-colors">
                Browse Brownie Menu
              </Link>
            </li>
            <li>
              <Link href="/track" className="hover:text-[#C68642] transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <Link
                href="/bulk-orders"
                className="hover:text-[#C68642] transition-colors"
              >
                Party & Corporate Gifting
              </Link>
            </li>
            <li>
              <Link
                href="/account"
                className="hover:text-[#C68642] transition-colors"
              >
                Past Orders (OTP Login)
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="hover:text-[#C68642] transition-colors text-[#FFF8F0]/55"
              >
                Baker&apos;s Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        {/* Mini FAQ */}
        <div>
          <h4 className="font-serif text-lg font-semibold text-white">
            Common Questions
          </h4>
          <div className="mt-4 space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.q}>
                <p className="text-sm font-semibold text-[#C68642]">{faq.q}</p>
                <p className="text-xs text-[#FFF8F0]/75 mt-1 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#FFF8F0]/10 py-5 px-4 text-center text-xs text-[#FFF8F0]/55">
        © {new Date().getFullYear()} {SITE_CONFIG.brandName}. Handcrafted with
        love in {SITE_CONFIG.city}.
      </div>
    </footer>
  );
}
