import { NextResponse } from 'next/server';
import { getTelegramConfig, updateTelegramConfig } from '@/lib/storage';
import { sendTelegramMessage } from '@/lib/telegram';

export async function GET() {
  try {
    const config = getTelegramConfig();
    return NextResponse.json({ success: true, data: config });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { botToken, chatId, isEnabled, testMessage } = body;

    const updated = updateTelegramConfig({
      botToken: botToken !== undefined ? botToken : '',
      chatId: chatId !== undefined ? chatId : '',
      isEnabled: isEnabled !== undefined ? Boolean(isEnabled) : false,
      lastTestedAt: new Date().toISOString(),
    });

    let testResult = null;
    if (testMessage) {
      testResult = await sendTelegramMessage(
        `🚀 <b>TELEGRAM NOTIFICATION LINK VERIFIED!</b>\n\nYour 1-man Cloud Kitchen platform is connected. You will now receive instant alerts for new kitchens, FSSAI reviews, orders, and ₹501 onboarding / ₹201 monthly pass payments!`
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
      testResult,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
