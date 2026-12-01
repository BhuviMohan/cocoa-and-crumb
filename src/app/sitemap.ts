import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/data/repository';
import { SITE_CONFIG } from '@/lib/config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const baseUrl = SITE_CONFIG.siteUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/menu`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/bulk-orders`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/track`, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
