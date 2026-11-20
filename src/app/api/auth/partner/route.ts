import { NextResponse } from 'next/server';
import {
  requestPartnerOTP,
  verifyPartnerOTP,
  verifySessionToken,
  sanitizeKitchen
} from '@/lib/auth';
import { getKitchenById } from '@/lib/storage';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '') || request.headers.get('x-partner-token') || '';

    if (!token || !verifySessionToken(token)) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Decode kitchenId from payload "partner:kitch-xxx"
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [payload] = decoded.split(':');
    const kitchenId = payload.replace('partner:', '');

    const kitchen = getKitchenById(kitchenId);
    if (!kitchen) {
      return NextResponse.json({ authenticated: false, error: 'Kitchen not found' }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      kitchen: sanitizeKitchen(kitchen),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ authenticated: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, phone, otp, channel } = body;

    // 1. REQUEST OTP STEP
    if (action === 'request_otp') {
      if (!phone) {
        return NextResponse.json(
          { success: false, error: 'Please enter your registered mobile number.' },
          { status: 400 }
        );
      }

      const otpResult = await requestPartnerOTP(phone, channel || 'whatsapp');
      if (!otpResult.success) {
        return NextResponse.json(
          { success: false, error: otpResult.message },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        message: otpResult.message,
        channel: otpResult.channel,
        kitchenName: otpResult.kitchenName,
        maskedDestination: otpResult.maskedDestination,
        devHintOtp: otpResult.devHintOtp,
      });
    }

    // 2. VERIFY OTP STEP (Default or explicit action)
    if (action === 'verify_otp' || otp) {
      if (!phone || !otp) {
        return NextResponse.json(
          { success: false, error: 'Please provide both mobile number and 6-digit OTP.' },
          { status: 400 }
        );
      }

      const verifyResult = verifyPartnerOTP(phone, otp);
      if (!verifyResult.success) {
        return NextResponse.json(
          { success: false, error: verifyResult.message },
          { status: 401 }
        );
      }

      const response = NextResponse.json({
        success: true,
        token: verifyResult.token,
        kitchen: verifyResult.kitchen,
        message: 'Kitchen partner authenticated successfully via OTP.',
      });

      if (verifyResult.token) {
        response.cookies.set({
          name: 'the_cloud_kitchen_partner_token',
          value: verifyResult.token,
          httpOnly: false,
          path: '/',
          maxAge: 7 * 24 * 60 * 60,
          sameSite: 'lax',
        });
      }

      return response;
    }

    return NextResponse.json(
      { success: false, error: 'Invalid action. Supported actions: request_otp, verify_otp' },
      { status: 400 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error in partner auth';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Partner logged out successfully.' });
  response.cookies.delete('the_cloud_kitchen_partner_token');
  return response;
}
