import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCouponByCode, getSettings } from '@/lib/data/repository';
import { calculateOrderTotals } from '@/lib/pricing';

const schema = z.object({
  code: z.string().trim().min(1),
  subtotalInr: z.number().nonnegative(),
  fulfillmentType: z.enum(['delivery', 'pickup']).default('delivery'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid coupon code.' },
        { status: 400 }
      );
    }

    const [coupon, settings] = await Promise.all([
      getCouponByCode(parsed.data.code),
      getSettings(),
    ]);

    if (!coupon) {
      return NextResponse.json(
        { error: 'Coupon code not found.' },
        { status: 404 }
      );
    }

    const breakdown = calculateOrderTotals({
      items: [{ unitPriceInr: parsed.data.subtotalInr, quantity: 1 }],
      fulfillmentType: parsed.data.fulfillmentType,
      settings,
      coupon,
    });

    if (breakdown.couponError) {
      return NextResponse.json(
        { error: breakdown.couponError },
        { status: 400 }
      );
    }

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
      },
      discountInr: breakdown.discountInr,
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to validate coupon right now.' },
      { status: 500 }
    );
  }
}
