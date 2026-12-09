import { NextRequest, NextResponse } from 'next/server';
import { getConsumerFoodFeed, getPartnerIndustryFeed } from '@/lib/live-content';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const channelParam = (request.nextUrl.searchParams.get('channel') || '').toLowerCase();
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').toLowerCase();
  const fresh = request.nextUrl.searchParams.get('fresh') === '1';

  const isPartner =
    channelParam === 'partner' ||
    channelParam === 'b2b' ||
    (!channelParam && host.includes('rasoi.online'));

  const data = isPartner
    ? await getPartnerIndustryFeed(fresh)
    : await getConsumerFoodFeed(fresh);

  return NextResponse.json(
    {
      channel: isPartner ? 'partner' : 'consumer',
      ...data,
    },
    {
      headers: {
        'Cache-Control': fresh ? 'no-store' : 'public, s-maxage=3600, stale-while-revalidate=600',
      },
    }
  );
}
