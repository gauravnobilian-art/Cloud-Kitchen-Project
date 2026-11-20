import { NextResponse } from 'next/server';
import { getMenuItems, addMenuItem, updateMenuItem, deleteMenuItem } from '@/lib/storage';
import { MenuItem } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const kitchenId = searchParams.get('kitchenId') || undefined;
    const items = getMenuItems(kitchenId);
    return NextResponse.json({ success: true, data: items });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch menu items';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { kitchenId, name, description, price, category, isVeg, isAvailable, image, prepTime } = body;

    if (!kitchenId || !name || price === undefined) {
      return NextResponse.json({ success: false, error: 'Missing kitchenId, name, or price' }, { status: 400 });
    }

    const newItem: MenuItem = {
      id: 'item-' + Date.now(),
      kitchenId,
      name,
      description: description || '',
      price: Number(price),
      category: category || 'Main Course',
      isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      image: image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=500&q=80',
      prepTime: Number(prepTime) || 15,
    };

    const saved = addMenuItem(newItem);
    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing item id' }, { status: 400 });
    }
    const updated = updateMenuItem(id, updates);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Item not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing item id' }, { status: 400 });
    }
    const deleted = deleteMenuItem(id);
    return NextResponse.json({ success: deleted });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
