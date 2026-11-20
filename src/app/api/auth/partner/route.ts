import { NextResponse } from 'next/server';
import { authenticateKitchenPartner, verifySessionToken } from '@/lib/auth';
import { getKitchenById } from '@/lib/storage';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '') || request.headers.get('x-partner-token') || '';

    if (!token || !verifySessionToken(token)) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    // Decode kitchenId
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [payload] = decoded.split(':');
    const kitchenId = payload.replace('partner:', '');

    const kitchen = getKitchenById(kitchenId);
    if (!kitchen) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    return NextResponse.json({
      authenticated: true,
      kitchen: {
        id: kitchen.id,
        name: kitchen.name,
        ownerName: kitchen.ownerName,
        phone: kitchen.phone,
        fssaiStatus: kitchen.fssaiStatus,
        subscriptionStatus: kitchen.subscriptionStatus,
        isOpen: kitchen.isOpen,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ authenticated: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, pin } = body;

    if (!phone || !pin) {
      return NextResponse.json(
        { success: false, error: 'Please enter registered mobile number and 4-digit PIN.' },
        { status: 400 }
      );
    }

    const result = authenticateKitchenPartner(phone, pin);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.message }, { status: 401 });
    }

    const response = NextResponse.json({
      success: true,
      token: result.token,
      kitchen: result.kitchen,
      message: 'Kitchen partner authenticated successfully.',
    });

    if (result.token) {
      response.cookies.set({
        name: 'the_cloud_kitchen_partner_token',
        value: result.token,
        httpOnly: false,
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
        sameSite: 'lax',
      });
    }

    return response;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Partner logged out successfully.' });
  response.cookies.delete('the_cloud_kitchen_partner_token');
  return response;
}
