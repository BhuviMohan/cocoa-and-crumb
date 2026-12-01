import { NextResponse } from 'next/server';
import { createReview } from '@/lib/data/repository';
import { reviewSchema } from '@/lib/validation/schemas';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`reviews:${ip}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Please wait before submitting another review.' },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid review' },
      { status: 400 }
    );
  }

  const review = await createReview({
    product_id: parsed.data.productId ?? null,
    customer_name: parsed.data.customerName,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
  });

  return NextResponse.json({
    review,
    message: 'Thank you! Your review will appear once approved by the baker.',
  });
}
