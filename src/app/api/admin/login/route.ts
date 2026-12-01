import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  DEMO_ADMIN_COOKIE_NAME,
  signDemoToken,
} from '@/lib/auth/admin';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Enter a valid email and password.' },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    if (isSupabaseConfigured()) {
      const sb = await createServerSupabaseClient();
      if (!sb) {
        return NextResponse.json(
          { error: 'Supabase not configured' },
          { status: 500 }
        );
      }

      const { data, error } = await sb.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || 'Invalid credentials' },
          { status: 401 }
        );
      }

      const adminSb = createAdminSupabaseClient();
      const { data: adminUser } = await adminSb!
        .from('admin_users')
        .select('role')
        .eq('auth_user_id', data.user.id)
        .maybeSingle();

      if (!adminUser) {
        await sb.auth.signOut();
        return NextResponse.json(
          { error: 'This account does not have owner/admin access.' },
          { status: 403 }
        );
      }

      return NextResponse.json({ ok: true, email: data.user.email });
    }

    // Local Demo Mode
    const demoEmail =
      process.env.DEMO_ADMIN_EMAIL || 'admin@cocoaandcrumb.in';
    const demoPass = process.env.DEMO_ADMIN_PASSWORD || 'brownielove';

    if (email !== demoEmail || password !== demoPass) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ ok: true, email, mode: 'demo' });
    res.cookies.set(DEMO_ADMIN_COOKIE_NAME, signDemoToken(email), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 });
  }
}
