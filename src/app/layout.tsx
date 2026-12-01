import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/providers/ToastProvider';
import { CartProvider } from '@/components/providers/CartProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { SITE_CONFIG } from '@/lib/config';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: `${SITE_CONFIG.brandName} | Small-Batch Fudgy Brownies`,
    template: `%s | ${SITE_CONFIG.brandName}`,
  },
  description:
    'Artisanal small-batch Belgian chocolate brownies baked fresh to order by Sinthuja Mohan in West Tambaram - 600063. Classic fudge, Nutella stuffed, Kashmiri walnut & 100% eggless boxes.',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: SITE_CONFIG.brandName,
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.tagline}`,
    description:
      'Small-batch fudgy brownies baked fresh to order in West Tambaram - 600063. Order online for delivery or self-pickup.',
    images: [{ url: '/images/hero-brownies.jpg', width: 1200, height: 630 }],
  },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#3E2723',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FFF8F0] text-[#3E2723]">
        <ToastProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <WhatsAppButton />
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
