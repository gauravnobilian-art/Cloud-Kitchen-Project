import { NextResponse } from 'next/server';
import { getPlatformStats } from '@/lib/storage';

export async function GET() {
  try {
    const stats = getPlatformStats();
    return NextResponse.json({ success: true, data: stats });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
