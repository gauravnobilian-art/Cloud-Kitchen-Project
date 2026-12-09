import { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

export default function robots(): MetadataRoute.Robots {
  const host = (headers().get('x-forwarded-host') || headers().get('host') || '').toLowerCase();
  const baseUrl = host.includes('rasoi.online')
    ? `https://${PARTNER_DOMAIN}`
    : process.env.NEXT_PUBLIC_BASE_URL || `https://${CUSTOMER_DOMAIN}`;

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/support/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
