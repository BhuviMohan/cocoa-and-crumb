import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import {
  deleteCoupon,
  getAllCoupons,
  upsertCoupon,
} from '@/lib/data/repository';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const coupons = await getAllCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json();
  if (!body.code) {
    return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });
  }
  const coupon = await upsertCoupon(body);
  return NextResponse.json({ coupon });
}

export async function DELETE(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  }
  await deleteCoupon(id);
  return NextResponse.json({ ok: true });
}
