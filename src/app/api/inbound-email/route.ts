import { NextRequest, NextResponse } from 'next/server';
import { sendTelegramSupportAlert } from '@/lib/support';
import { CUSTOMER_DOMAIN } from '@/lib/domains';

function extractSender(raw: unknown): { name: string; email: string } {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as { Email?: string; email?: string; Name?: string; name?: string };
    const email = (obj.Email || obj.email || '').trim().toLowerCase();
    const name = (obj.Name || obj.name || email.split('@')[0] || 'Visitor').trim();
    return { name, email };
  }
  const str = String(raw || '').trim();
  const angleMatch = str.match(/^(.*?)\s*<([^>]+)>$/);
  if (angleMatch) {
    return {
      name: angleMatch[1].replace(/["']/g, '').trim() || angleMatch[2],
      email: angleMatch[2].trim().toLowerCase(),
    };
  }
  return {
    name: str.split('@')[0] || 'Visitor',
    email: str.toLowerCase(),
  };
}

/**
 * Inbound email webhook for Cloudflare Email Routing Worker, Brevo Inbound Parse,
 * or any email-to-webhook forwarder. Forwards direct support emails to Telegram.
 */
export async function POST(request: NextRequest) {
  try {
    const expectedSecret = (process.env.INBOUND_EMAIL_SECRET || '').trim();
    if (expectedSecret) {
      const provided =
        request.headers.get('x-inbound-secret') ||
        request.nextUrl.searchParams.get('secret') ||
        '';
      if (provided !== expectedSecret) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
      }
    }

    const body = await request.json();
    const sender = extractSender(body.Sender || body.from || body.sender);
    const subject = String(body.Subject || body.subject || '(No Subject)').trim();
    const message = String(
      body.ExtractedMarkdownMessage ||
        body.RawTextBody ||
        body.text ||
        body.body ||
        '(Empty email body)'
    ).trim();
    const site = String(body.site || CUSTOMER_DOMAIN).trim();

    if (!sender.email || !sender.email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Missing valid sender email.' },
        { status: 400 }
      );
    }

    const ref = `EML-${Date.now().toString().slice(-6)}`;
    const tg = await sendTelegramSupportAlert({
      ref,
      name: sender.name,
      email: sender.email,
      subject,
      message,
      site,
      channel: 'inbound_email',
    });

    return NextResponse.json({ success: tg.success, ref, message: tg.message });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid inbound payload' }, { status: 400 });
  }
}
