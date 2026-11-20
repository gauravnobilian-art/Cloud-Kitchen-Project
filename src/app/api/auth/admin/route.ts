import { NextResponse } from 'next/server';
import {
  verifyAdmin2FA,
  generateSessionToken,
  verifySessionToken,
  getAdminTOTPSetup
} from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    // Provide Google Authenticator setup info
    if (action === 'totp_setup') {
      const setup = getAdminTOTPSetup();
      return NextResponse.json({ success: true, setup });
    }

    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '') || request.headers.get('x-admin-token') || '';

    if (!token || !verifySessionToken(token, 'admin')) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({ authenticated: true, role: 'super_admin' });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ authenticated: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password, totpCode } = body;

    const authCheck = verifyAdmin2FA(password, totpCode);
    if (!authCheck.success) {
      return NextResponse.json(
        { success: false, error: authCheck.error },
        { status: 401 }
      );
    }

    const token = generateSessionToken('admin');

    const response = NextResponse.json({
      success: true,
      token,
      message: 'Super Admin authenticated successfully via 2FA Google Authenticator.',
    });

    // Set secure cookie
    response.cookies.set({
      name: 'the_cloud_kitchen_admin_token',
      value: token,
      httpOnly: false,
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
      sameSite: 'lax',
    });

    return response;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully.' });
  response.cookies.delete('the_cloud_kitchen_admin_token');
  return response;
}
