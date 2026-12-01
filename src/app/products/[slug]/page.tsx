import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { getProductBySlug, getProducts } from '@/lib/data/repository';
import { ProductDetailClient } from '@/components/products/ProductDetailClient';
import { ProductCard } from '@/components/products/ProductCard';
import { SITE_CONFIG } from '@/lib/config';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: 'Product Not Found' };
  }
  return {
    title: product.name,
    description: product.short_description,
    openGraph: {
      title: `${product.name} | ${SITE_CONFIG.brandName}`,
      description: product.short_description,
      images: [{ url: product.image_url }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const lowestPrice =
    product.variants && product.variants.length > 0
      ? Math.min(...product.variants.map((v) => v.price_inr))
      : 480;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: `${SITE_CONFIG.siteUrl}${product.image_url}`,
    description: product.description,
    brand: {
      '@type': 'Brand',
      name: SITE_CONFIG.brandName,
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: lowestPrice,
      availability: product.in_stock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5D4037] hover:text-[#3E2723] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Menu
      </Link>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#3E2723]/10">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3E2723] mb-6">
            You May Also Love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
