import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import {
  deleteProduct,
  getProducts,
  upsertProduct,
} from '@/lib/data/repository';

const variantSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1),
  pieces: z.number().int().min(1),
  price_inr: z.number().int().min(1),
  compare_at_inr: z.number().int().nullable().optional(),
  in_stock: z.boolean().default(true),
  sort_order: z.number().int().optional(),
});

const productSchema = z.object({
  id: z.string().optional(),
  category_id: z.string().nullable().optional(),
  name: z.string().min(2),
  slug: z.string().min(2),
  short_description: z.string().default(''),
  description: z.string().default(''),
  ingredients: z.string().default(''),
  allergens: z.string().default(''),
  image_url: z.string().min(1),
  tags: z.array(z.string()).default([]),
  is_eggless: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  in_stock: z.boolean().default(true),
  sort_order: z.number().int().default(1),
  variants: z.array(variantSchema).optional(),
});

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const products = await getProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid product data' },
      { status: 400 }
    );
  }
  const product = await upsertProduct(parsed.data);
  return NextResponse.json({ product });
}

export async function DELETE(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing product id' }, { status: 400 });
  }
  await deleteProduct(id);
  return NextResponse.json({ ok: true });
}
