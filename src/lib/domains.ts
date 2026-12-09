/**
 * Multi-Domain Routing & Cross-Domain Link Helper
 * Configures the two connected domains:
 * 1. thecloudkitchen.online (Food Lover Hub: Tiffin Planner, Meal Savings & Regional Guides)
 * 2. rasoi.online (Home Chef Toolkit: Profit Calculator, FSSAI Guide, QR Maker & Gear)
 */

export const CUSTOMER_DOMAIN = process.env.NEXT_PUBLIC_CUSTOMER_DOMAIN || 'thecloudkitchen.online';
export const PARTNER_DOMAIN = process.env.NEXT_PUBLIC_PARTNER_DOMAIN || 'rasoi.online';

export function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Get full URL for thecloudkitchen.online routes
 */
export function getCustomerUrl(path = '/'): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined') {
    const host = window.location.host;
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      return cleanPath;
    }
  }
  return `https://${CUSTOMER_DOMAIN}${cleanPath}`;
}

/**
 * Get full URL for rasoi.online routes
 */
export function getPartnerUrl(path = '/'): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined') {
    const host = window.location.host;
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      if (cleanPath === '/') return '/rasoi';
      return cleanPath;
    }
  }
  return `https://${PARTNER_DOMAIN}${cleanPath}`;
}
