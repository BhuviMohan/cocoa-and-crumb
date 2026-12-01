import fs from 'fs/promises';
import path from 'path';
import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import {
  createAdminSupabaseClient,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/admin';

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `brownie-${Date.now()}.${ext}`;

  if (isSupabaseAdminConfigured()) {
    const sb = createAdminSupabaseClient()!;
    const { error } = await sb.storage
      .from('product-images')
      .upload(fileName, bytes, { contentType: file.type, upsert: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data } = sb.storage.from('product-images').getPublicUrl(fileName);
    return NextResponse.json({ url: data.publicUrl });
  }

  // Local fallback
  const uploadDir = path.join(process.cwd(), 'public', 'images', 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, fileName), bytes);
  return NextResponse.json({ url: `/images/uploads/${fileName}` });
}
