import { NextResponse } from 'next/server';
import { getSubscriptions, addSubscription, getKitchenById, updateKitchen, addAILog } from '@/lib/storage';
import { notifySubscriptionPaid } from '@/lib/telegram';
import { SubscriptionRecord } from '@/types';
import { computeKitchenRanking } from '@/lib/ranking';
import { sanitizeKitchen } from '@/lib/auth';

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
    const { kitchenId, paymentRef, type } = body;

    if (!kitchenId) {
      return NextResponse.json({ success: false, error: 'Missing kitchenId' }, { status: 400 });
    }

    const kitchen = getKitchenById(kitchenId);
    if (!kitchen) {
      return NextResponse.json({ success: false, error: 'Kitchen not found' }, { status: 404 });
    }

    const paymentType: 'onboarding_501' | 'monthly_201' = type === 'onboarding_501' ? 'onboarding_501' : 'monthly_201';
    const amount = paymentType === 'onboarding_501' ? 501 : 201;
    const planName = paymentType === 'onboarding_501'
      ? 'One-Time Onboarding & Document Verification (₹501)'
      : 'Monthly Active Listing Pass (₹201/mo)';

    // Extend subscription by 30 days
    const currentExpiry = new Date(kitchen.subscriptionExpiresAt || Date.now());
    const baseDate = currentExpiry > new Date() ? currentExpiry : new Date();
    const newExpiresAt = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const updatedKitchen = updateKitchen(kitchenId, {
      subscriptionStatus: 'active',
      subscriptionExpiresAt: newExpiresAt,
      isOpen: kitchen.fssaiStatus === 'verified' ? true : kitchen.isOpen,
      onboardingFeePaid: true,
      monthlyFeeAmount: 201,
    });

    const newSub: SubscriptionRecord = {
      id: 'SUB-' + Math.floor(1000 + Math.random() * 9000),
      kitchenId,
      kitchenName: kitchen.name,
      amount,
      type: paymentType,
      planName,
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
      details: `Received ₹${amount} fee for ${kitchen.name} (Ref: ${saved.paymentRef}). Visibility score restored and valid until ${saved.validUntil}.`,
      status: 'success'
    });

    // Notify solo-founder on Telegram!
    await notifySubscriptionPaid(kitchen.name, amount, saved.paymentRef);

    return NextResponse.json({
      success: true,
      data: saved,
      kitchen: updatedKitchen ? sanitizeKitchen(updatedKitchen) : null,
      message: `Successfully processed ₹${amount} payment. Listing active for next 30 days!`
    }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
