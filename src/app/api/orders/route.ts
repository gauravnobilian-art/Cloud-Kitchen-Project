import { NextResponse } from 'next/server';
import { getOrders, addOrder, updateOrderStatus, getKitchenById, addAILog } from '@/lib/storage';
import { notifyNewOrderPlaced } from '@/lib/telegram';
import { Order } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const kitchenId = searchParams.get('kitchenId') || undefined;
    const orders = getOrders(kitchenId);
    return NextResponse.json({ success: true, data: orders });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch orders';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      customerName,
      customerPhone,
      deliveryAddress,
      kitchenId,
      items,
      paymentMethod,
      legalConsentAccepted,
    } = body;

    if (!customerName || !customerPhone || !deliveryAddress || !kitchenId || !items || !items.length) {
      return NextResponse.json(
        { success: false, error: 'Missing customer details or cart items' },
        { status: 400 }
      );
    }

    const kitchen = getKitchenById(kitchenId);
    const kitchenName = kitchen ? kitchen.name : 'Cloud Kitchen Partner';

    const itemTotal = items.reduce((acc: number, item: { price: number; quantity: number }) => {
      return acc + item.price * item.quantity;
    }, 0);

    const deliveryFee = 0; // Free delivery platform feature
    const platformFee = 0; // Zero platform fee for customers
    const grandTotal = itemTotal + deliveryFee + platformFee;

    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);

    const newOrder: Order = {
      id: orderId,
      customerName,
      customerPhone,
      deliveryAddress,
      kitchenId,
      kitchenName,
      items,
      itemTotal,
      deliveryFee,
      platformFee,
      grandTotal,
      status: 'placed',
      paymentStatus: 'paid', // UPI / Mock Paid
      paymentMethod: paymentMethod || 'UPI',
      legalConsentAccepted: Boolean(legalConsentAccepted),
      createdAt: new Date().toISOString(),
      estimatedDeliveryMinutes: kitchen?.preparationTimeMinutes ? kitchen.preparationTimeMinutes + 15 : 30,
    };

    const saved = addOrder(newOrder);

    // AI audit log
    addAILog({
      id: 'log-ord-' + saved.id,
      timestamp: new Date().toISOString(),
      agentName: 'Order Dispatcher Agent',
      action: 'Order Processed',
      targetId: saved.id,
      details: `New order #${saved.id} (₹${saved.grandTotal}) placed for ${saved.kitchenName}. Customer: ${saved.customerName}`,
      status: 'success'
    });

    // Notify solo-founder on Telegram instantly!
    await notifyNewOrderPlaced(saved);

    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { orderId, status } = body;
    if (!orderId || !status) {
      return NextResponse.json({ success: false, error: 'Missing orderId or status' }, { status: 400 });
    }

    const updated = updateOrderStatus(orderId, status);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }

    addAILog({
      id: 'log-ord-stat-' + Date.now(),
      timestamp: new Date().toISOString(),
      agentName: 'Kitchen Display Agent',
      action: 'Status Shift',
      targetId: orderId,
      details: `Order #${orderId} status transitioned to '${status}'`,
      status: 'info'
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
