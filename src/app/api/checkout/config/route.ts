import { NextResponse } from 'next/server';
import {
  getBlockedDates,
  getDeliverySlots,
  getSettings,
} from '@/lib/data/repository';
import { getEarliestAvailableDate } from '@/lib/slots';

export async function GET() {
  const [settings, slots, blockedDates] = await Promise.all([
    getSettings(),
    getDeliverySlots(true),
    getBlockedDates(),
  ]);

  const earliestDate = getEarliestAvailableDate(settings.min_lead_time_days);

  return NextResponse.json({
    settings: {
      is_shop_open: settings.is_shop_open,
      delivery_charge_inr: settings.delivery_charge_inr,
      free_delivery_threshold_inr: settings.free_delivery_threshold_inr,
      min_lead_time_days: settings.min_lead_time_days,
      daily_order_capacity: settings.daily_order_capacity,
      whatsapp_number: settings.whatsapp_number,
      delivery_areas: settings.delivery_areas,
    },
    earliestDate,
    slots,
    blockedDates,
  });
}
