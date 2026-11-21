/**
 * Multi-Domain Routing & Cross-Domain Link Helper
 * Configures the segregation between:
 * 1. thecloudkitchen.online (Customer Marketplace)
 * 2. rasoi.online (Partner / Super Admin Command Center)
 */

export const CUSTOMER_DOMAIN = process.env.NEXT_PUBLIC_CUSTOMER_DOMAIN || 'thecloudkitchen.online';
export const PARTNER_DOMAIN = process.env.NEXT_PUBLIC_PARTNER_DOMAIN || 'rasoi.online';

export function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Get full URL for Customer Storefront routes
 */
export function getCustomerUrl(path = '/'): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined') {
    const host = window.location.host;
    // In local development, stay on current origin unless specifically testing cross-domain
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      return cleanPath;
    }
  }
  return `https://${CUSTOMER_DOMAIN}${cleanPath}`;
}

/**
 * Get full URL for Partner / Admin routes
 */
export function getPartnerUrl(path = '/partner/login'): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (typeof window !== 'undefined') {
    const host = window.location.host;
    // In local development, stay on current origin unless specifically testing cross-domain
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      return cleanPath;
    }
  }
  return `https://${PARTNER_DOMAIN}${cleanPath}`;
}
