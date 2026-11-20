import { NextResponse } from 'next/server';
import { verifyFSSAIWithGovtRegistry } from '@/lib/fssai-govt';
import { getKitchenById } from '@/lib/storage';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { licenseNumber, kitchenId } = body;

    if (!licenseNumber) {
      return NextResponse.json(
        { success: false, error: 'Please provide a 14-digit FSSAI license number.' },
        { status: 400 }
      );
    }

    let kitchenContext = undefined;
    if (kitchenId) {
      const kitchen = getKitchenById(kitchenId);
      if (kitchen) {
        kitchenContext = {
          id: kitchen.id,
          name: kitchen.name,
          ownerName: kitchen.ownerName,
          city: kitchen.city,
          address: kitchen.address,
        };
      }
    }

    const result = await verifyFSSAIWithGovtRegistry(licenseNumber, kitchenContext);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.message },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.govtRecord,
      message: result.message,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Govt FSSAI API verification failed';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
