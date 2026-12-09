import { NextRequest, NextResponse } from 'next/server';
import { getConsumerFoodFeed, getPartnerIndustryFeed } from '@/lib/live-content';

export const revalidate = 3600;

export async function GET(request: NextRequest) {
  const channel = request.nextUrl.searchParams.get('channel');
  const data =
    channel === 'partner' ? await getPartnerIndustryFeed() : await getConsumerFoodFeed();

  return NextResponse.json({
    channel: channel === 'partner' ? 'partner' : 'consumer',
    ...data,
  });
}
