import { NextResponse } from 'next/server';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { DEMO_ADMIN_COOKIE_NAME } from '@/lib/auth/admin';

export async function POST() {
  if (isSupabaseConfigured()) {
    const sb = await createServerSupabaseClient();
    await sb?.auth.signOut();
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(DEMO_ADMIN_COOKIE_NAME);
  return res;
}
