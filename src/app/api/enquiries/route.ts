import { NextResponse } from 'next/server';
import { createBulkEnquiry, getSettings } from '@/lib/data/repository';
import { bulkEnquirySchema } from '@/lib/validation/schemas';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { sendBulkEnquiryOwnerEmail } from '@/lib/notifications/email';
import { buildWhatsAppLink } from '@/lib/config';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`enquiries:${ip}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many enquiries. Please try again shortly.' },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = bulkEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid enquiry' },
      { status: 400 }
    );
  }

  const enquiry = await createBulkEnquiry({
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    event_type: parsed.data.eventType,
    estimated_boxes: parsed.data.estimatedBoxes,
    event_date: parsed.data.eventDate || null,
    message: parsed.data.message || null,
  });

  const settings = await getSettings();
  await sendBulkEnquiryOwnerEmail(enquiry).catch(() => {});

  const whatsappUrl = buildWhatsAppLink(
    settings.whatsapp_number,
    `Hi ${settings.brand_name}! I submitted a bulk enquiry for ${enquiry.estimated_boxes} boxes (${enquiry.event_type}) on ${enquiry.event_date || 'flexible date'}. Name: ${enquiry.name}`
  );

  return NextResponse.json({ enquiry, whatsappUrl });
}
