import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import {
  addBlockedDate,
  deleteDeliverySlot,
  getBlockedDates,
  getDeliverySlots,
  getSettings,
  removeBlockedDate,
  saveDeliverySlot,
  updateSettings,
} from '@/lib/data/repository';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const [settings, slots, blockedDates] = await Promise.all([
    getSettings(),
    getDeliverySlots(false),
    getBlockedDates(),
  ]);
  return NextResponse.json({ settings, slots, blockedDates });
}

export async function PUT(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  if (body.action === 'add_blocked_date') {
    const entry = await addBlockedDate(body.blocked_date, body.reason);
    return NextResponse.json({ blockedDate: entry });
  }
  if (body.action === 'remove_blocked_date') {
    await removeBlockedDate(body.id);
    return NextResponse.json({ ok: true });
  }
  if (body.action === 'save_slot') {
    const slot = await saveDeliverySlot(body.slot);
    return NextResponse.json({ slot });
  }
  if (body.action === 'delete_slot') {
    await deleteDeliverySlot(body.id);
    return NextResponse.json({ ok: true });
  }

  const settings = await updateSettings(body.settings ?? body);
  return NextResponse.json({ settings });
}
