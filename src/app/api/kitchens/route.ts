import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getKitchens, addKitchen, addAILog } from '@/lib/storage';
import { validateAndAnalyzeFSSAI } from '@/lib/fssai';
import { notifyNewKitchenOnboarded } from '@/lib/telegram';
import { Kitchen } from '@/types';
import { computeKitchenRanking } from '@/lib/ranking';
import { sanitizeKitchen } from '@/lib/auth';
import { filterKitchensByCustomerLocation } from '@/lib/location';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const latParam = searchParams.get('lat');
    const lngParam = searchParams.get('lng');
    let kitchens = getKitchens();

    if (status) {
      kitchens = kitchens.filter(k => k.fssaiStatus === status);
    }

    // Strict pinpoint location filtering if customer GPS is provided
    if (latParam && lngParam) {
      const cLat = parseFloat(latParam);
      const cLng = parseFloat(lngParam);
      if (!isNaN(cLat) && !isNaN(cLng)) {
        kitchens = filterKitchensByCustomerLocation(kitchens, cLat, cLng);
      }
    }

    const sanitized = kitchens.map(sanitizeKitchen);
    return NextResponse.json({ success: true, data: sanitized });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch kitchens';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      tagline,
      description,
      address,
      city,
      pincode,
      phone,
      email,
      ownerName,
      upiId,
      pin,
      fssaiNumber,
      cuisineTypes,
      vegOnly,
      bannerImage,
      logoImage,
      fssaiDocUrl,
    } = body;

    if (!name || !phone || !fssaiNumber || !ownerName || !address) {
      return NextResponse.json(
        { success: false, error: 'Missing required onboarding fields (Kitchen Name, Owner, Phone, Address, FSSAI Number).' },
        { status: 400 }
      );
    }

    // AI FSSAI validation check
    const fssaiAnalysis = validateAndAnalyzeFSSAI(fssaiNumber, city);

    const subscriptionExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const partialKitchen = {
      name,
      rating: 5.0,
      ratingCount: 1,
      isOpen: false,
      preparationTimeMinutes: 25,
      subscriptionExpiresAt,
      ranking: {
        tenureMonths: 1,
        ordersFulfilled: 0,
        ordersRejected: 0,
        fulfillmentRate: 100,
        customerRating: 5.0,
        ratingCount: 1,
        totalOrdersCompleted: 0,
        subscriptionDueDate: subscriptionExpiresAt,
        isPaymentOverdue: false,
        daysOverdue: 0,
        visibilityScore: 60,
        rankTier: 'Rising Star' as const,
      }
    };

    const { metrics } = computeKitchenRanking(partialKitchen);

    const newKitchen: Kitchen = {
      id: 'kitch-' + Date.now(),
      name,
      tagline: tagline || 'Authentic Desi Cloud Kitchen Delicacies',
      description: description || 'Fresh food delivered straight from our cloud kitchen.',
      address,
      city: city || 'New Delhi',
      pincode: pincode || '110001',
      phone,
      email: email || '',
      ownerName,
      upiId: upiId || phone + '@upi',
      pin: pin ? String(pin).trim() : crypto.randomInt(1000, 9999).toString(),
      fssaiNumber: fssaiAnalysis.licenseNumber,
      fssaiDocUrl: fssaiDocUrl || '',
      fssaiStatus: 'pending',
      fssaiVerificationNotes: `AI Pre-Audit: ${fssaiAnalysis.recommendation} (Confidence: ${fssaiAnalysis.confidenceScore}%). ${fssaiAnalysis.aiNotes.join(' | ')}`,
      subscriptionStatus: 'active',
      onboardingFeePaid: true,
      monthlyFeeAmount: 201,
      subscriptionExpiresAt,
      subscriptionStartedAt: new Date().toISOString(),
      ranking: metrics,
      isOpen: false, // Closed until approved
      preparationTimeMinutes: 25,
      rating: 5.0,
      ratingCount: 1,
      cuisineTypes: cuisineTypes && cuisineTypes.length ? cuisineTypes : ['Desi Food', 'Cloud Kitchen'],
      vegOnly: Boolean(vegOnly),
      bannerImage: bannerImage || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
      logoImage: logoImage || 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=300&q=80',
      latitude: body.latitude ? Number(body.latitude) : 28.6139,
      longitude: body.longitude ? Number(body.longitude) : 77.2090,
      deliveryRadiusKm: body.deliveryRadiusKm ? Number(body.deliveryRadiusKm) : 5.0,
      createdAt: new Date().toISOString(),
    };

    const saved = addKitchen(newKitchen);

    // Log AI action
    addAILog({
      id: 'log-onboard-' + saved.id,
      timestamp: new Date().toISOString(),
      agentName: 'Onboarding Sentinel Agent',
      action: 'Kitchen Onboarded',
      targetId: saved.id,
      details: `New kitchen ${saved.name} registered. Onboarding Fee: ₹501. Monthly Active Fee: ₹201/mo. Initial Karma Visibility Score: ${metrics.visibilityScore}/100.`,
      status: fssaiAnalysis.isValidFormat ? 'info' : 'alert'
    });

    // Send Telegram Notification to the Solo Founder!
    await notifyNewKitchenOnboarded(saved);

    return NextResponse.json({
      success: true,
      data: sanitizeKitchen(saved),
      analysis: fssaiAnalysis,
      message: 'Kitchen successfully registered with ₹501 onboarding pass!'
    }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
