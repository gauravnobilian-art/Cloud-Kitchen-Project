import { NextRequest, NextResponse } from 'next/server';
import {
  sendBrevoEmail,
  sendTelegramSupportAlert,
} from '@/lib/support';
import { CUSTOMER_DOMAIN, PARTNER_DOMAIN } from '@/lib/domains';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Lightweight per-instance rate limiter (5 requests per 10 mins per IP)
const rateMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 5;
}

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { success: false, error: 'Too many messages sent. Please wait a few minutes before trying again.' },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Honeypot field: silently ignore automated bot submissions
    if (body.website && String(body.website).trim().length > 0) {
      return NextResponse.json({
        success: true,
        ref: 'SUP-OK',
        message: 'Message sent! We will reply to your email.',
      });
    }

    const name = String(body.name || '').trim().slice(0, 80);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 120);
    const subject = String(body.subject || '').trim().slice(0, 150);
    const message = String(body.message || '').trim().slice(0, 2000);
    const host = (
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      ''
    ).toLowerCase();
    const requestedSite = String(body.site || '').trim();
    const site =
      requestedSite === PARTNER_DOMAIN || (!requestedSite && host.includes('rasoi.online'))
        ? PARTNER_DOMAIN
        : CUSTOMER_DOMAIN;

    if (!name || name.length < 2) {
      return NextResponse.json({ success: false, error: 'Please enter your name.' }, { status: 400 });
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
          error: 'Could not deliver your message right now. Please try again shortly.',
        },
        { status: 502 }
      );
    }

    // Best-effort auto-acknowledgement email to visitor (No-Reply)
    await sendBrevoEmail({
      toEmail: email,
      toName: name,
      subject: `[${ref}] Message received: ${subject}`,
      textContent: `Hi ${name},\n\nThank you for writing via ${site}. Your message (Ref: ${ref}) has been received and we will reply to ${email} shortly.\n\nYour message:\n"${message}"\n\n---\nThis is an automated no-reply message. To send a follow-up, please use https://${site}/contact`,
    }).catch(() => undefined);

    return NextResponse.json({
      success: true,
      ref,
      message: 'Message sent! We have been notified and will reply to your email.',
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request body.' },
      { status: 400 }
    );
  }
}
