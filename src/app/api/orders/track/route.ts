import { NextResponse } from 'next/server';
import { getOrderByNumberAndPhone } from '@/lib/data/repository';
import { trackOrderSchema } from '@/lib/validation/schemas';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`track:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = trackOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid details' },
      { status: 400 }
    );
  }

  const order = await getOrderByNumberAndPhone(
    parsed.data.orderNumber,
    parsed.data.phone
  );

  if (!order) {
    return NextResponse.json(
      { error: 'No matching order found. Check your Order ID and phone number.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ order });
}
