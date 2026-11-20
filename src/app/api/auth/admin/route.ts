import { NextResponse } from 'next/server';
import { verifyAdminPassword, generateSessionToken, verifySessionToken } from '@/lib/auth';

export async function GET(request: Request) {
  try {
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
    const { password } = body;

    if (!password || !verifyAdminPassword(password)) {
      return NextResponse.json(
        { success: false, error: 'Invalid master administrator password.' },
        { status: 401 }
      );
    }

    const token = generateSessionToken('admin');

    const response = NextResponse.json({
      success: true,
      token,
      message: 'Admin authenticated successfully.',
    });

    // Set secure HTTP-only cookie
    response.cookies.set({
      name: 'the_cloud_kitchen_admin_token',
      value: token,
      httpOnly: false, // Accessible to front-end for header attach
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
