import { NextResponse } from 'next/server';
import { getKitchens, addKitchen, addAILog } from '@/lib/storage';
import { validateAndAnalyzeFSSAI } from '@/lib/fssai';
import { notifyNewKitchenOnboarded } from '@/lib/telegram';
import { Kitchen } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    let kitchens = getKitchens();

    if (status) {
      kitchens = kitchens.filter(k => k.fssaiStatus === status);
    }

    return NextResponse.json({ success: true, data: kitchens });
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

    // Initial status: If format is valid, keep as 'pending' for solo-founder review,
    // but AI marks verification notes
    const newKitchen: Kitchen = {
      id: 'kitch-' + Date.now(),
      name,
      tagline: tagline || 'Home Cooked Delicacies',
      description: description || 'Fresh food delivered straight from our cloud kitchen.',
      address,
      city: city || 'New Delhi',
      pincode: pincode || '110001',
      phone,
      email: email || '',
      ownerName,
      upiId: upiId || phone + '@upi',
      pin: pin ? String(pin).trim() : '1234',
      fssaiNumber: fssaiAnalysis.licenseNumber,
      fssaiDocUrl: fssaiDocUrl || '',
      fssaiStatus: 'pending', // Requires founder review in 1-click
      fssaiVerificationNotes: `AI Pre-Audit: ${fssaiAnalysis.recommendation} (Confidence: ${fssaiAnalysis.confidenceScore}%). ${fssaiAnalysis.aiNotes.join(' | ')}`,
      subscriptionStatus: 'trial', // 14-day free trial on onboarding
      subscriptionPlan: 'monthly_599',
      subscriptionExpiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      isOpen: false, // Closed until approved
      preparationTimeMinutes: 25,
      rating: 5.0,
      ratingCount: 1,
      cuisineTypes: cuisineTypes && cuisineTypes.length ? cuisineTypes : ['Homestyle', 'Cloud Kitchen'],
      vegOnly: Boolean(vegOnly),
      bannerImage: bannerImage || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
      logoImage: logoImage || 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=300&q=80',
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
      details: `New kitchen ${saved.name} applied with FSSAI ${saved.fssaiNumber}. AI Recommendation: ${fssaiAnalysis.recommendation}`,
      status: fssaiAnalysis.isValidFormat ? 'info' : 'alert'
    });

    // Send Telegram Notification to the Solo Founder!
    await notifyNewKitchenOnboarded(saved);

    return NextResponse.json({
      success: true,
      data: saved,
      analysis: fssaiAnalysis,
      message: 'Kitchen successfully registered and submitted for verification!'
    }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
