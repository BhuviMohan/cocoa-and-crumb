import type { BakerySettings, BlockedDate } from '@/types/database';

/**
 * Formats a Date as YYYY-MM-DD in local time.
 */
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns the earliest selectable delivery/pickup date string (YYYY-MM-DD)
 * given the minimum lead time in days.
 */
export function getEarliestAvailableDate(
  minLeadTimeDays: number,
  today: Date = new Date()
): string {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  base.setDate(base.getDate() + Math.max(0, minLeadTimeDays));
  return toDateString(base);
}

export interface DateAvailabilityResult {
  available: boolean;
  reason?: string;
}

/**
 * Checks whether a requested YYYY-MM-DD date is valid for ordering:
 * - Shop must be open
 * - Meets minimum lead time
 * - Not in blocked_dates
 * - Below daily_order_capacity
 */
export function checkDateAvailability(params: {
  requestedDate: string;
  settings: Pick<
    BakerySettings,
    'is_shop_open' | 'min_lead_time_days' | 'daily_order_capacity'
  >;
  blockedDates: BlockedDate[];
  existingOrdersCountForDate: number;
  today?: Date;
}): DateAvailabilityResult {
  const {
    requestedDate,
    settings,
    blockedDates,
    existingOrdersCountForDate,
    today = new Date(),
  } = params;

  if (!settings.is_shop_open) {
    return {
      available: false,
      reason: 'The bakery is currently closed for new orders.',
    };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
    return { available: false, reason: 'Invalid date format.' };
  }

  const earliest = getEarliestAvailableDate(settings.min_lead_time_days, today);
  if (requestedDate < earliest) {
    return {
      available: false,
      reason: `Orders require at least ${settings.min_lead_time_days} day(s) advance notice (earliest: ${earliest}).`,
    };
  }

  const blocked = blockedDates.find((b) => b.blocked_date === requestedDate);
  if (blocked) {
    return {
      available: false,
      reason: blocked.reason || 'This date is unavailable for deliveries.',
    };
  }

  if (existingOrdersCountForDate >= settings.daily_order_capacity) {
    return {
      available: false,
      reason: 'We have reached our fresh-bake capacity for this date. Please pick another day.',
    };
  }

  return { available: true };
}
