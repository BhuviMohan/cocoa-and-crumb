import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import { getOrders, updateOrderStatus } from '@/lib/data/repository';
import { sendOrderStatusUpdateEmail } from '@/lib/notifications/email';

const patchSchema = z.object({
  orderId: z.string().min(1),
  order_status: z
    .enum(['received', 'baking', 'out_for_delivery', 'delivered', 'cancelled'])
    .optional(),
  payment_status: z
    .enum(['pending', 'paid', 'failed', 'cod_pending'])
    .optional(),
});

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = await getOrders();
  return NextResponse.json({ orders });
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
  }

  const updated = await updateOrderStatus(parsed.data);
  if (!updated) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  if (parsed.data.order_status) {
    await sendOrderStatusUpdateEmail(updated).catch(() => {});
  }

  return NextResponse.json({ order: updated });
}
