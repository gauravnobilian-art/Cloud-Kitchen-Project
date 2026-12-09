import { NextRequest, NextResponse } from 'next/server';
import {
  sendBrevoEmail,
  sendTelegramPlainNote,
  verifySupportReplyToken,
} from '@/lib/support';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') || '';
  const payload = verifySupportReplyToken(token);
  if (!payload) {
    return NextResponse.json(
      { success: false, error: 'This reply link is invalid or has expired.' },
      { status: 401 }
    );
  }
  return NextResponse.json({
    success: true,
    data: {
      ref: payload.ref,
      toEmail: payload.toEmail,
      toName: payload.toName,
      subject: payload.subject,
      site: payload.site,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = String(body.token || '');
    const replyMessage = String(body.replyMessage || '').trim().slice(0, 4000);

    const payload = verifySupportReplyToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'This reply link is invalid or has expired.' },
        { status: 401 }
      );
    }

    if (!replyMessage || replyMessage.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Please write a reply message.' },
        { status: 400 }
      );
    }

    const emailSubject = payload.subject.toLowerCase().startsWith('re:')
      ? payload.subject
      : `Re: ${payload.subject} [${payload.ref}]`;

    const emailResult = await sendBrevoEmail({
      toEmail: payload.toEmail,
      toName: payload.toName,
      subject: emailSubject,
      textContent: `Hi ${payload.toName},\n\n${replyMessage}\n\n— ${payload.site}\n\nPlease do not reply directly to this email. For any follow-up, use https://${payload.site}/contact`,
    });

    if (!emailResult.success) {
      return NextResponse.json(
        { success: false, error: `Failed to send email reply: ${emailResult.message}` },
        { status: 502 }
      );
    }

    await sendTelegramPlainNote(
      `✅ <b>Reply Sent via Email</b>\n<b>Ref:</b> <code>${payload.ref}</code>\n<b>To:</b> ${payload.toName} (${payload.toEmail})\n<b>Message:</b> ${replyMessage.slice(0, 300)}`
    );

    return NextResponse.json({
      success: true,
      message: `Email reply delivered to ${payload.toEmail}!`,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request payload.' },
      { status: 400 }
    );
  }
}
