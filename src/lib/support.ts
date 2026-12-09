import crypto from 'crypto';
import { CUSTOMER_DOMAIN } from './domains';

export interface SupportInquiry {
  ref: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  site: string;
  channel: 'contact_form' | 'inbound_email';
}

export interface SupportReplyPayload {
  ref: string;
  toEmail: string;
  toName: string;
  subject: string;
  site: string;
  exp: number;
}

export function getSupportEmail(): string {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL || `support@${CUSTOMER_DOMAIN}`;
}

function getTelegramCredentials() {
  return {
    botToken: (process.env.TELEGRAM_BOT_TOKEN || '').trim(),
    chatId: (process.env.TELEGRAM_CHAT_ID || '').trim(),
  };
}

function getBrevoCredentials() {
  return {
    apiKey: (process.env.BREVO_API_KEY || '').trim(),
    senderEmail: (process.env.BREVO_SENDER_EMAIL || getSupportEmail()).trim(),
    senderName: (process.env.BREVO_SENDER_NAME || 'The Cloud Kitchen').trim(),
  };
}

function getSigningSecret(): string {
  const secret = (process.env.ADMIN_SECRET || process.env.TELEGRAM_BOT_TOKEN || '').trim();
  if (!secret) {
    throw new Error('Support reply signing secret is not configured.');
  }
  return secret;
}

export function createSupportReplyToken(
  payload: Omit<SupportReplyPayload, 'exp'>
): string {
  const fullPayload: SupportReplyPayload = {
    ...payload,
    exp: Date.now() + 14 * 24 * 60 * 60 * 1000, // 14 days
  };
  const data = Buffer.from(JSON.stringify(fullPayload), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifySupportReplyToken(token: string): SupportReplyPayload | null {
  try {
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', getSigningSecret())
      .update(data)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as SupportReplyPayload;
    if (!parsed.toEmail || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function sendBrevoEmail(params: {
  toEmail: string;
  toName?: string;
  subject: string;
  textContent: string;
  htmlContent?: string;
  replyToEmail?: string;
}): Promise<{ success: boolean; message: string }> {
  const { apiKey, senderEmail, senderName } = getBrevoCredentials();
  if (!apiKey) {
    return { success: false, message: 'BREVO_API_KEY is not configured.' };
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        replyTo: { email: params.replyToEmail || getSupportEmail(), name: senderName },
        to: [{ email: params.toEmail, name: params.toName || params.toEmail }],
        subject: params.subject,
        textContent: params.textContent,
        htmlContent: params.htmlContent || `<p>${escapeHtml(params.textContent).replace(/\n/g, '<br/>')}</p>`,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        message: (data && (data.message || data.code)) || `Brevo HTTP ${res.status}`,
      };
    }

    return { success: true, message: 'Email delivered via Brevo.' };
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Email network error',
    };
  }
}

export async function sendTelegramSupportAlert(
  inquiry: SupportInquiry
): Promise<{ success: boolean; message: string }> {
  const { botToken, chatId } = getTelegramCredentials();
  if (!botToken || !chatId) {
    return { success: false, message: 'Telegram credentials are not configured.' };
  }

  const token = createSupportReplyToken({
    ref: inquiry.ref,
    toEmail: inquiry.email,
    toName: inquiry.name,
    subject: inquiry.subject,
    site: inquiry.site,
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || `https://${CUSTOMER_DOMAIN}`;
  const quickReplyUrl = `${baseUrl}/support/reply?token=${encodeURIComponent(token)}`;
  const sourceLabel =
    inquiry.channel === 'inbound_email' ? 'INBOUND SUPPORT EMAIL' : 'NEW CONTACT US MESSAGE';

  const text = [
    `📩 <b>${sourceLabel}</b>`,
    `<b>Ref:</b> <code>${escapeHtml(inquiry.ref)}</code>`,
    `<b>Site:</b> ${escapeHtml(inquiry.site)}`,
    `<b>From:</b> ${escapeHtml(inquiry.name)} (${escapeHtml(inquiry.email)})`,
    `<b>Subject:</b> ${escapeHtml(inquiry.subject)}`,
    '',
    `<b>Message:</b>`,
    escapeHtml(inquiry.message.slice(0, 2000)),
    '',
    `<i>Tap the button below to reply directly from Telegram (sends an email to ${escapeHtml(inquiry.email)}), or email them manually.</i>`,
  ].join('\n');

  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [
              {
                text: '✉️ Reply Directly from Telegram',
                url: quickReplyUrl,
              },
            ],
          ],
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) {
      return {
        success: false,
        message: (data && data.description) || `Telegram HTTP ${res.status}`,
      };
    }

    return { success: true, message: 'Delivered to Telegram.' };
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Telegram network error',
    };
  }
}

export async function sendTelegramPlainNote(text: string): Promise<void> {
  const { botToken, chatId } = getTelegramCredentials();
  if (!botToken || !chatId) return;

  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      }),
    });
  } catch {
    // Best-effort notification
  }
}
