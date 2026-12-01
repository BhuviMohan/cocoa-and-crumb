import { describe, it, expect } from 'vitest';
import { calculateOrderTotals, validateCoupon } from '../pricing';
import { checkDateAvailability, getEarliestAvailableDate } from '../slots';
import type { Coupon } from '@/types/database';

const defaultSettings = {
  delivery_charge_inr: 60,
  free_delivery_threshold_inr: 999,
};

describe('calculateOrderTotals', () => {
  it('adds delivery fee below free-delivery threshold', () => {
    const res = calculateOrderTotals({
      items: [{ unitPriceInr: 480, quantity: 1 }],
      fulfillmentType: 'delivery',
      settings: defaultSettings,
    });
    expect(res.subtotalInr).toBe(480);
    expect(res.deliveryFeeInr).toBe(60);
    expect(res.totalInr).toBe(540);
  });

  it('waives delivery fee at or above threshold', () => {
    const res = calculateOrderTotals({
      items: [{ unitPriceInr: 500, quantity: 2 }],
      fulfillmentType: 'delivery',
      settings: defaultSettings,
    });
    expect(res.subtotalInr).toBe(1000);
    expect(res.deliveryFeeInr).toBe(0);
    expect(res.totalInr).toBe(1000);
  });

  it('waives delivery fee for self-pickup regardless of subtotal', () => {
    const res = calculateOrderTotals({
      items: [{ unitPriceInr: 480, quantity: 1 }],
      fulfillmentType: 'pickup',
      settings: defaultSettings,
    });
    expect(res.deliveryFeeInr).toBe(0);
    expect(res.totalInr).toBe(480);
  });

  it('applies percentage coupon with max discount cap', () => {
    const coupon: Coupon = {
      id: 'c1',
      code: 'FIRST10',
      discount_type: 'percentage',
      discount_value: 10,
      min_order_inr: 450,
      max_discount_inr: 150,
      expires_at: null,
      usage_limit: 100,
      times_used: 0,
      is_active: true,
    };

    const res = calculateOrderTotals({
      items: [{ unitPriceInr: 2000, quantity: 1 }],
      fulfillmentType: 'delivery',
      settings: defaultSettings,
      coupon,
    });
    expect(res.discountInr).toBe(150);
    expect(res.totalInr).toBe(1850);
  });

  it('applies flat coupon', () => {
    const coupon: Coupon = {
      id: 'c2',
      code: 'FUDGE100',
      discount_type: 'flat',
      discount_value: 100,
      min_order_inr: 900,
      max_discount_inr: null,
      expires_at: null,
      usage_limit: 50,
      times_used: 0,
      is_active: true,
    };

    const res = calculateOrderTotals({
      items: [{ unitPriceInr: 950, quantity: 1 }],
      fulfillmentType: 'delivery',
      settings: defaultSettings,
      coupon,
    });
    expect(res.discountInr).toBe(100);
    expect(res.deliveryFeeInr).toBe(60);
    expect(res.totalInr).toBe(910);
  });
});

describe('validateCoupon', () => {
  const baseCoupon: Coupon = {
    id: 'c',
    code: 'TEST',
    discount_type: 'flat',
    discount_value: 50,
    min_order_inr: 500,
    max_discount_inr: null,
    expires_at: null,
    usage_limit: 10,
    times_used: 2,
    is_active: true,
  };

  it('rejects expired coupon', () => {
    const err = validateCoupon(
      { ...baseCoupon, expires_at: '2020-01-01T00:00:00Z' },
      800,
      new Date('2026-01-01')
    );
    expect(err).toContain('expired');
  });

  it('rejects coupon when usage limit reached', () => {
    const err = validateCoupon({ ...baseCoupon, times_used: 10 }, 800);
    expect(err).toContain('usage limit');
  });

  it('rejects coupon below minimum order', () => {
    const err = validateCoupon(baseCoupon, 400);
    expect(err).toContain('Minimum order');
  });
});

describe('checkDateAvailability', () => {
  const today = new Date(2026, 10, 30); // Nov 30, 2026
  const settings = {
    is_shop_open: true,
    min_lead_time_days: 1,
    daily_order_capacity: 15,
  };

  it('computes earliest date with lead time', () => {
    expect(getEarliestAvailableDate(1, today)).toBe('2026-12-01');
    expect(getEarliestAvailableDate(2, today)).toBe('2026-12-02');
  });

  it('rejects dates earlier than min lead time', () => {
    const res = checkDateAvailability({
      requestedDate: '2026-11-30',
      settings,
      blockedDates: [],
      existingOrdersCountForDate: 0,
      today,
    });
    expect(res.available).toBe(false);
  });

  it('rejects blocked dates', () => {
    const res = checkDateAvailability({
      requestedDate: '2026-12-02',
      settings,
      blockedDates: [
        { id: 'b1', blocked_date: '2026-12-02', reason: 'Family event' },
      ],
      existingOrdersCountForDate: 0,
      today,
    });
    expect(res.available).toBe(false);
    expect(res.reason).toBe('Family event');
  });

  it('rejects dates at daily capacity', () => {
    const res = checkDateAvailability({
      requestedDate: '2026-12-02',
      settings,
      blockedDates: [],
      existingOrdersCountForDate: 15,
      today,
    });
    expect(res.available).toBe(false);
  });

  it('accepts valid available date', () => {
    const res = checkDateAvailability({
      requestedDate: '2026-12-02',
      settings,
      blockedDates: [],
      existingOrdersCountForDate: 4,
      today,
    });
    expect(res.available).toBe(true);
  });
});
