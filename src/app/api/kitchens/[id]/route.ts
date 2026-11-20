import { NextResponse } from 'next/server';
import { getKitchenById, updateKitchen, addAILog } from '@/lib/storage';
import { notifyFSSAIStatusUpdate } from '@/lib/telegram';
import { sanitizeKitchen } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const kitchen = getKitchenById(params.id);
    if (!kitchen) {
      return NextResponse.json({ success: false, error: 'Kitchen not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: sanitizeKitchen(kitchen) });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const existing = getKitchenById(params.id);
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Kitchen not found' }, { status: 404 });
    }

    const previousStatus = existing.fssaiStatus;
    const updated = updateKitchen(params.id, body);

    // If FSSAI status changed by Admin
    if (body.fssaiStatus && body.fssaiStatus !== previousStatus) {
      addAILog({
        id: 'log-fssai-act-' + Date.now(),
        timestamp: new Date().toISOString(),
        agentName: 'FSSAI Sentinel Agent',
        action: 'Manual Decision Applied',
        targetId: params.id,
        details: `Kitchen ${existing.name} status changed from ${previousStatus} to ${body.fssaiStatus}. Remarks: ${body.fssaiVerificationNotes || 'None'}`,
        status: body.fssaiStatus === 'verified' ? 'success' : 'alert'
      });

      // Notify Telegram
      await notifyFSSAIStatusUpdate(existing.name, body.fssaiStatus, body.fssaiVerificationNotes);
    }

    return NextResponse.json({ success: true, data: updated ? sanitizeKitchen(updated) : null });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
