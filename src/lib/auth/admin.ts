import crypto from 'crypto';
import { cookies } from 'next/headers';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';

const DEMO_COOKIE = 'cocoa_admin_session';

function getSessionSecret(): string {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.DEMO_ADMIN_PASSWORD ||
    'cocoa-crumb-local-dev-secret'
  );
}

export function signDemoToken(email: string): string {
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(email)
    .digest('hex');
  return `${email}|${sig}`;
}

export function verifyDemoToken(token: string): string | null {
  const [email, sig] = token.split('|');
  if (!email || !sig) return null;
  const expected = crypto
    .createHmac('sha256', getSessionSecret())
    .update(email)
    .digest('hex');
  if (sig !== expected) return null;
  return email;
}

export async function getAuthenticatedAdmin(): Promise<{
  email: string;
  role: string;
} | null> {
  if (isSupabaseConfigured()) {
    const sb = await createServerSupabaseClient();
    const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
    if (!data.user) return null;

    const adminSb = createAdminSupabaseClient();
    if (!adminSb) return null;

    const { data: adminRow } = await adminSb
      .from('admin_users')
      .select('email, role')
      .eq('auth_user_id', data.user.id)
      .maybeSingle();

    if (!adminRow) return null;
    return { email: adminRow.email, role: adminRow.role };
  }

  // Local Demo Mode
  const cookieStore = await cookies();
  const token = cookieStore.get(DEMO_COOKIE)?.value;
  if (!token) return null;
  const email = verifyDemoToken(token);
  if (!email) return null;
  return { email, role: 'owner' };
}

export const DEMO_ADMIN_COOKIE_NAME = DEMO_COOKIE;
