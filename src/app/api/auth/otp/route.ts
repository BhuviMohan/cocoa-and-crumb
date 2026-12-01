import { NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getOrdersByCustomerContact } from '@/lib/data/repository';

const sendSchema = z.object({
  action: z.literal('send'),
  contact: z.string().trim().min(5),
});

const verifySchema = z.object({
  action: z.literal('verify'),
  contact: z.string().trim().min(5),
  otp: z.string().trim().min(4).max(8),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`otp:${ip}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many OTP requests. Try again in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const body = await request.json();

  if (body.action === 'send') {
    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Enter a valid email or phone' }, { status: 400 });
    }
    const contact = parsed.data.contact;
    const isEmail = contact.includes('@');

    if (isSupabaseConfigured()) {
      const sb = await createServerSupabaseClient();
      if (!sb) return NextResponse.json({ error: 'Auth unavailable' }, { status: 500 });
      const { error } = isEmail
        ? await sb.auth.signInWithOtp({ email: contact })
        : await sb.auth.signInWithOtp({
            phone: contact.startsWith('+') ? contact : `+91${contact.slice(-10)}`,
          });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ sent: true, mode: 'supabase' });
    }

    return NextResponse.json({
      sent: true,
      mode: 'demo',
      demoHint: 'Use demo OTP 123456',
    });
  }

  if (body.action === 'verify') {
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid OTP format' }, { status: 400 });
    }
    const { contact, otp } = parsed.data;
    const isEmail = contact.includes('@');

    if (isSupabaseConfigured()) {
      const sb = await createServerSupabaseClient();
      if (!sb) return NextResponse.json({ error: 'Auth unavailable' }, { status: 500 });

      const { error } = isEmail
        ? await sb.auth.verifyOtp({ email: contact, token: otp, type: 'email' })
        : await sb.auth.verifyOtp({
            phone: contact.startsWith('+') ? contact : `+91${contact.slice(-10)}`,
            token: otp,
            type: 'sms',
          });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 401 });
      }
    } else if (otp !== '123456') {
      return NextResponse.json(
        { error: 'Invalid OTP. In Demo Mode use 123456.' },
        { status: 401 }
      );
    }

    const orders = await getOrdersByCustomerContact(
      isEmail ? { email: contact } : { phone: contact }
    );
    return NextResponse.json({ verified: true, orders });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
