import { NextResponse } from 'next/server';
import { getAILogs } from '@/lib/storage';
import { runAutonomousSweep } from '@/lib/ai-agent';

export async function GET() {
  try {
    const logs = getAILogs();
    return NextResponse.json({ success: true, data: logs });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST() {
  try {
    const sweepResult = await runAutonomousSweep();
    return NextResponse.json({
      success: true,
      message: 'Autonomous platform health sweep executed successfully.',
      result: sweepResult
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
