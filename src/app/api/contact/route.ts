import { NextRequest, NextResponse } from 'next/server';
import {
  getSupportEmail,
  sendBrevoEmail,
  sendTelegramSupportAlert,
} from '@/lib/support';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();
    const host = (
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      ''
    ).toLowerCase();
    const site = String(
      body.site || (host.includes('rasoi.online') ? PARTNER_DOMAIN : CUSTOMER_DOMAIN)
    ).trim();

    if (!name || name.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Please enter your name.' },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }
    if (!subject || subject.length < 3) {
      return NextResponse.json(
        { success: false, error: 'Please enter a short subject.' },
        { status: 400 }
      );
    }
    if (!message || message.length < 5) {
      return NextResponse.json(
        { success: false, error: 'Please write your message.' },
        { status: 400 }
      );
    }

    const ref = `SUP-${Date.now().toString().slice(-6)}`;

    const telegramResult = await sendTelegramSupportAlert({
      ref,
      name,
      email,
      subject,
      message,
      site,
      channel: 'contact_form',
    });

    if (!telegramResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: `Could not notify support desk right now (${telegramResult.message}). Please email ${getSupportEmail()} directly.`,
        },
        { status: 502 }
      );
    }

    // Best-effort auto-acknowledgement email to visitor
    await sendBrevoEmail({
      toEmail: email,
      toName: name,
      subject: `[${ref}] We received your message: ${subject}`,
      textContent: `Hi ${name},\n\nThank you for contacting ${site}. Your message (Ref: ${ref}) has been forwarded to our support team and we will reply to ${email} shortly.\n\nYour message:\n"${message}"\n\nSupport Email: ${getSupportEmail()}`,
    }).catch(() => undefined);

    return NextResponse.json({
      success: true,
      ref,
      message: 'Message sent! Our support team has been notified and will reply to your email.',
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request body.' },
      { status: 400 }
    );
  }
}
