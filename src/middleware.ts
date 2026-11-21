import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const CUSTOMER_DOMAIN = process.env.NEXT_PUBLIC_CUSTOMER_DOMAIN || 'thecloudkitchen.online';
const PARTNER_DOMAIN = process.env.NEXT_PUBLIC_PARTNER_DOMAIN || 'rasoi.online';

export function middleware(request: NextRequest) {
  const rawHost =
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    request.nextUrl.hostname ||
    '';
  const host = rawHost.toLowerCase();
  const { pathname, search } = request.nextUrl;

  // 1. Allow Next.js internal static assets, API calls, and public files to pass through
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') // Static files like favicon.ico, sitemap.xml, robots.txt, images
  ) {
    return NextResponse.next();
  }

  // 2. Identify if the incoming request is targeting the Partner / Admin domain (rasoi.online)
  // Supports production domain, subdomains (partner.localhost / admin.localhost), and dev query parameter (?domain=rasoi.online)
  const isRasoiDomain =
    host.includes('rasoi.online') ||
    host.startsWith('partner.') ||
    host.startsWith('admin.') ||
    request.nextUrl.searchParams.get('domain') === 'rasoi.online' ||
    request.cookies.get('ck_domain')?.value === 'rasoi.online';

  if (isRasoiDomain) {
    // ==========================================
    // DOMAIN 1: rasoi.online (Partner / Admin)
    // ==========================================

    // Root URL on rasoi.online rewrites to the dedicated Rasoi Portal Landing Page
    if (pathname === '/') {
      const url = request.nextUrl.clone();
      url.pathname = '/rasoi';
      const response = NextResponse.rewrite(url);
      response.headers.set('x-site-domain', 'rasoi.online');
      return response;
    }

    // Customer storefront pages accessed on rasoi.online redirect to the customer domain
    if (pathname.startsWith('/cart') || pathname.startsWith('/kitchen/')) {
      return NextResponse.redirect(new URL(`https://${CUSTOMER_DOMAIN}${pathname}${search}`));
    }

    const response = NextResponse.next();
    response.headers.set('x-site-domain', 'rasoi.online');
    return response;
  } else {
    // ==========================================
    // DOMAIN 2: thecloudkitchen.online (Customer)
    // ==========================================

    // In production, any attempt to access Partner or Admin pages on the customer domain redirects to rasoi.online
    if (
      (pathname.startsWith('/admin') || pathname.startsWith('/partner') || pathname === '/rasoi') &&
      host.includes('thecloudkitchen.online')
    ) {
      return NextResponse.redirect(new URL(`https://${PARTNER_DOMAIN}${pathname}${search}`));
    }

    const response = NextResponse.next();
    response.headers.set('x-site-domain', 'thecloudkitchen.online');
    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
