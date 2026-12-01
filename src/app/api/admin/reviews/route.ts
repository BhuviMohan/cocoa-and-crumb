import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { getReviews, setReviewApproval } from '@/lib/data/repository';

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const reviews = await getReviews(false);
  return NextResponse.json({ reviews });
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id, is_approved } = (await request.json()) as {
    id: string;
    is_approved: boolean;
  };
  await setReviewApproval(id, Boolean(is_approved));
  return NextResponse.json({ ok: true });
}
