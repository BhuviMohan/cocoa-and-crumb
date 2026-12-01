import type { BakerySettings, Coupon, FulfillmentType } from '@/types/database';

export interface PricedLineItem {
  unitPriceInr: number;
  quantity: number;
}

export interface PriceBreakdown {
  subtotalInr: number;
  deliveryFeeInr: number;
  discountInr: number;
  totalInr: number;
  couponError?: string;
}

/**
 * Computes authoritative order totals on the server.
 * Never trusts client-supplied prices or totals.
 */
export function calculateOrderTotals(params: {
  items: PricedLineItem[];
  fulfillmentType: FulfillmentType;
  settings: Pick<
    BakerySettings,
    'delivery_charge_inr' | 'free_delivery_threshold_inr'
  >;
  coupon?: Coupon | null;
  now?: Date;
}): PriceBreakdown {
  const { items, fulfillmentType, settings, coupon, now = new Date() } = params;

  const subtotalInr = items.reduce((sum, item) => {
    const qty = Math.max(0, Math.floor(item.quantity));
    const price = Math.max(0, Math.round(item.unitPriceInr));
    return sum + price * qty;
  }, 0);

  let deliveryFeeInr = 0;
  if (fulfillmentType === 'delivery' && subtotalInr > 0) {
    deliveryFeeInr =
      subtotalInr >= settings.free_delivery_threshold_inr
        ? 0
        : settings.delivery_charge_inr;
  }

  let discountInr = 0;
  let couponError: string | undefined;

  if (coupon) {
    const validationError = validateCoupon(coupon, subtotalInr, now);
    if (validationError) {
      couponError = validationError;
    } else if (coupon.discount_type === 'percentage') {
      discountInr = Math.round((subtotalInr * coupon.discount_value) / 100);
      if (coupon.max_discount_inr !== null && coupon.max_discount_inr > 0) {
        discountInr = Math.min(discountInr, coupon.max_discount_inr);
      }
    } else {
      discountInr = coupon.discount_value;
    }
    // Discount cannot exceed subtotal
    discountInr = Math.min(discountInr, subtotalInr);
  }

  const totalInr = Math.max(0, subtotalInr + deliveryFeeInr - discountInr);

  return {
    subtotalInr,
    deliveryFeeInr,
    discountInr,
    totalInr,
    couponError,
  };
}

export function validateCoupon(
  coupon: Coupon,
  subtotalInr: number,
  now: Date = new Date()
): string | null {
  if (!coupon.is_active) {
    return 'This coupon is no longer active.';
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return 'This coupon has expired.';
  }
  if (
    coupon.usage_limit !== null &&
    coupon.times_used >= coupon.usage_limit
  ) {
    return 'This coupon has reached its usage limit.';
  }
  if (subtotalInr < coupon.min_order_inr) {
    return `Minimum order of ₹${coupon.min_order_inr} required for ${coupon.code}.`;
  }
  return null;
}
