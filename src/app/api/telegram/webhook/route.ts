import { NextRequest, NextResponse } from 'next/server';
import { sendBrevoEmail, sendTelegramPlainNote } from '@/lib/support';
import { CUSTOMER_DOMAIN } from '@/lib/domains';

/**
 * Optional Telegram Bot Webhook handler for native swipe-to-reply inside Telegram chat.
 * Parses `From: Name (email)` and `Subject: ...` from the replied-to alert and sends
 * an email back to the visitor via Brevo.
 */
export async function POST(request: NextRequest) {
  try {
    const secretHeader = request.headers.get('x-telegram-bot-api-secret-token') || '';
    const expectedSecret = (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim();
    if (expectedSecret && secretHeader !== expectedSecret) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }

    const update = await request.json();
    const message = update?.message;
    const ownerChatId = (process.env.TELEGRAM_CHAT_ID || '').trim();

    if (!message || !ownerChatId || String(message.chat?.id) !== ownerChatId) {
      return NextResponse.json({ ok: true });
    }

    const replyText = String(message.text || '').trim();
    const originalText = String(message.reply_to_message?.text || '');
    if (!replyText || !originalText) {
      return NextResponse.json({ ok: true });
    }

    const fromMatch = originalText.match(/From:\s*(.+?)\s*\(([^\s()]+@[^\s()]+)\)/i);
    if (!fromMatch) {
      return NextResponse.json({ ok: true });
    }

    const toName = fromMatch[1].trim();
    const toEmail = fromMatch[2].trim();
    const subjectMatch = originalText.match(/Subject:\s*(.+)/i);
    const refMatch = originalText.match(/Ref:\s*([A-Z0-9-]+)/i);
    const siteMatch = originalText.match(/Site:\s*(\S+)/i);

    const baseSubject = subjectMatch ? subjectMatch[1].trim() : 'Your Inquiry';
    const refSuffix = refMatch ? ` [${refMatch[1]}]` : '';
    const site = siteMatch ? siteMatch[1] : CUSTOMER_DOMAIN;

    const result = await sendBrevoEmail({
      toEmail,
      toName,
      subject: `Re: ${baseSubject}${refSuffix}`,
      textContent: `Hi ${toName},\n\n${replyText}\n\n— Support Team (${site})`,
    });

    if (result.success) {
      await sendTelegramPlainNote(`✅ Emailed reply to <b>${toName}</b> (${toEmail}).`);
    } else {
      await sendTelegramPlainNote(`❌ Could not send email reply: ${result.message}`);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
