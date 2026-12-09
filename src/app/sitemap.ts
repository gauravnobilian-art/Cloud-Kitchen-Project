import { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { CULINARY_GUIDES } from '@/lib/guides';
import { BUYER_PICK_GUIDES } from '@/lib/seo-engine';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export default function sitemap(): MetadataRoute.Sitemap {
  const host = (headers().get('x-forwarded-host') || headers().get('host') || '').toLowerCase();
  const isRasoi = host.includes('rasoi.online');
  const baseUrl = isRasoi
    ? `https://${PARTNER_DOMAIN}`
    : process.env.NEXT_PUBLIC_BASE_URL || `https://${CUSTOMER_DOMAIN}`;

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${baseUrl}/picks`, lastModified: now, changeFrequency: 'hourly', priority: 0.95 },
    { url: `${baseUrl}/gear`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/guides`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/tools/profit-calculator`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/tools/fssai-checker`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/tools/qr-menu-maker`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/tools/tiffin-planner`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/fssai-compliance`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/refund-policy`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const guideRoutes: MetadataRoute.Sitemap = CULINARY_GUIDES.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const pickRoutes: MetadataRoute.Sitemap = BUYER_PICK_GUIDES.map((pick) => ({
    url: `${baseUrl}/picks/${pick.slug}`,
    lastModified: now,
    changeFrequency: 'hourly',
    priority: 0.9,
  }));

  return [...staticRoutes, ...pickRoutes, ...guideRoutes];
}
