import { NextResponse } from 'next/server';
import { getSubscriptions, addSubscription, getKitchenById, updateKitchen, addAILog } from '@/lib/storage';
import { notifySubscriptionPaid } from '@/lib/telegram';
import { SubscriptionRecord } from '@/types';

export async function GET() {
  try {
    const subs = getSubscriptions();
    return NextResponse.json({ success: true, data: subs });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { kitchenId, paymentRef } = body;

    if (!kitchenId) {
      return NextResponse.json({ success: false, error: 'Missing kitchenId' }, { status: 400 });
    }

    const kitchen = getKitchenById(kitchenId);
    if (!kitchen) {
      return NextResponse.json({ success: false, error: 'Kitchen not found' }, { status: 404 });
    }

    // Extend subscription by 30 days
    const newExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    updateKitchen(kitchenId, {
      subscriptionStatus: 'active',
      subscriptionExpiresAt: newExpiresAt,
      isOpen: kitchen.fssaiStatus === 'verified' ? true : kitchen.isOpen, // Can open if verified
    });

    const newSub: SubscriptionRecord = {
      id: 'SUB-' + Math.floor(100 + Math.random() * 900),
      kitchenId,
      kitchenName: kitchen.name,
      amount: 599,
      planName: 'Monthly ₹599 Cloud Kitchen Pass',
      status: 'active',
      startDate: new Date().toISOString().split('T')[0],
      validUntil: newExpiresAt.split('T')[0],
      paymentRef: paymentRef || 'UPI-' + Date.now(),
      createdAt: new Date().toISOString(),
    };

    const saved = addSubscription(newSub);

    // AI audit log
    addAILog({
      id: 'log-sub-pay-' + Date.now(),
      timestamp: new Date().toISOString(),
      agentName: 'Subscription Guardian Agent',
      action: 'Payment Captured',
      targetId: kitchenId,
      details: `Received ₹599 subscription fee for ${kitchen.name} (Ref: ${saved.paymentRef}). Validity extended to ${saved.validUntil}.`,
      status: 'success'
    });

    // Alert solo-founder on Telegram!
    await notifySubscriptionPaid(kitchen.name, 599, saved.paymentRef);

    return NextResponse.json({
      success: true,
      data: saved,
      message: 'Subscription successfully activated for 30 days!'
    }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
