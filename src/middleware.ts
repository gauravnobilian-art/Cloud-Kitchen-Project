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
  const { pathname } = request.nextUrl;

  // Allow Next.js static assets, API routes, ads.txt, and files with extensions
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/static') ||
    pathname === '/ads.txt' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const isRasoiDomain =
    host.includes('rasoi.online') ||
    host.startsWith('partner.') ||
    request.nextUrl.searchParams.get('domain') === 'rasoi.online' ||
    request.cookies.get('ck_domain')?.value === 'rasoi.online';

  if (isRasoiDomain) {
    // Root URL on rasoi.online rewrites to the Rasoi Home Chef Toolkit hub
    if (pathname === '/') {
      const url = request.nextUrl.clone();
      url.pathname = '/rasoi';
      const response = NextResponse.rewrite(url);
      response.headers.set('x-site-domain', PARTNER_DOMAIN);
      return response;
    }

    const response = NextResponse.next();
    response.headers.set('x-site-domain', PARTNER_DOMAIN);
    return response;
  }

  const response = NextResponse.next();
  response.headers.set('x-site-domain', CUSTOMER_DOMAIN);
  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
