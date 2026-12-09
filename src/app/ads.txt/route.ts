import { NextResponse } from 'next/server';
import { ADSENSE_CLIENT } from '@/lib/monetization';

export function GET() {
  const pubId = ADSENSE_CLIENT.replace(/^ca-/, '').trim();

  if (pubId && pubId.startsWith('pub-')) {
    const body = `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`;
    return new NextResponse(body, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  return new NextResponse(
    '# Set NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx in Vercel Environment Variables to populate ads.txt automatically.\n',
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    }
  );
}
