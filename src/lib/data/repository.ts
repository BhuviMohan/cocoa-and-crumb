import {
  createAdminSupabaseClient,
  isSupabaseAdminConfigured,
} from '@/lib/supabase/admin';
import { readLocalDb, writeLocalDb } from './local-store';
import type {
  BakerySettings,
  BlockedDate,
  BulkEnquiry,
  Category,
  Coupon,
  Customer,
  DeliverySlot,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductVariant,
  Review,
} from '@/types/database';
import { SEED_SETTINGS } from './seed-data';

function useSupabase(): boolean {
  return isSupabaseAdminConfigured();
}

export async function getSettings(): Promise<BakerySettings> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb.from('settings').select('*').eq('id', 1).single();
    if (data) return data as BakerySettings;
  }
  return readLocalDb().settings ?? SEED_SETTINGS;
}

export async function updateSettings(
  patch: Partial<BakerySettings>
): Promise<BakerySettings> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data, error } = await sb
      .from('settings')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', 1)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BakerySettings;
  }
  const db = readLocalDb();
  db.settings = {
    ...db.settings,
    ...patch,
    id: 1,
    updated_at: new Date().toISOString(),
  };
  writeLocalDb(db);
  return db.settings;
}

export async function getCategories(): Promise<Category[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    return (data as Category[]) ?? [];
  }
  return [...readLocalDb().categories].sort(
    (a, b) => a.sort_order - b.sort_order
  );
}

export async function getProducts(options?: {
  onlyBestsellers?: boolean;
}): Promise<Product[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    let query = sb
      .from('products')
      .select('*, variants:product_variants(*), category:categories(*)')
      .order('sort_order', { ascending: true });
    if (options?.onlyBestsellers) {
      query = query.eq('is_bestseller', true);
    }
    const { data } = await query;
    return ((data as Product[]) ?? []).map((p) => ({
      ...p,
      variants: (p.variants ?? []).sort((a, b) => a.sort_order - b.sort_order),
    }));
  }

  const db = readLocalDb();
  let list = db.products.map((p) => ({
    ...p,
    category: db.categories.find((c) => c.id === p.category_id) ?? null,
    variants: db.variants
      .filter((v) => v.product_id === p.id)
      .sort((a, b) => a.sort_order - b.sort_order),
  }));
  if (options?.onlyBestsellers) {
    list = list.filter((p) => p.is_bestseller);
  }
  return list.sort((a, b) => a.sort_order - b.sort_order);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('products')
      .select('*, variants:product_variants(*), category:categories(*)')
      .eq('slug', slug)
      .single();
    if (!data) return null;
    const product = data as Product;
    product.variants = (product.variants ?? []).sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return product;
  }

  const db = readLocalDb();
  const p = db.products.find((item) => item.slug === slug);
  if (!p) return null;
  return {
    ...p,
    category: db.categories.find((c) => c.id === p.category_id) ?? null,
    variants: db.variants
      .filter((v) => v.product_id === p.id)
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function upsertProduct(
  productData: Omit<Partial<Product>, 'variants'> & {
    id?: string;
    variants?: Array<Partial<ProductVariant>>;
  }
): Promise<Product> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { variants, category: _cat, ...fields } = productData;
    let productId = fields.id;
    if (productId) {
      const { data, error } = await sb
        .from('products')
        .update({ ...fields, updated_at: new Date().toISOString() })
        .eq('id', productId)
        .select()
        .single();
      if (error) throw new Error(error.message);
      productId = data.id;
    } else {
      const { data, error } = await sb
        .from('products')
        .insert(fields)
        .select()
        .single();
      if (error) throw new Error(error.message);
      productId = data.id;
    }

    if (variants && productId) {
      await sb.from('product_variants').delete().eq('product_id', productId);
      if (variants.length > 0) {
        await sb.from('product_variants').insert(
          variants.map((v, idx) => ({
            product_id: productId,
            label: v.label || 'Box of 4',
            pieces: v.pieces ?? 4,
            price_inr: v.price_inr ?? 480,
            compare_at_inr: v.compare_at_inr ?? null,
            in_stock: v.in_stock ?? true,
            sort_order: v.sort_order ?? idx + 1,
          }))
        );
      }
    }

    const updated = await getProductBySlug(fields.slug || '');
    if (!updated) throw new Error('Failed to load saved product');
    return updated;
  }

  const db = readLocalDb();
  const id = productData.id || `prod-${Date.now()}`;
  const existingIdx = db.products.findIndex((p) => p.id === id);
  const now = new Date().toISOString();

  const savedProduct: Product = {
    id,
    category_id: productData.category_id ?? null,
    name: productData.name || 'Untitled Brownie',
    slug: productData.slug || `brownie-${Date.now()}`,
    short_description: productData.short_description || '',
    description: productData.description || '',
    ingredients: productData.ingredients || '',
    allergens: productData.allergens || '',
    image_url: productData.image_url || '/images/products/classic-fudge.png',
    gallery_urls: productData.gallery_urls ?? [
      productData.image_url || '/images/products/classic-fudge.png',
    ],
    tags: productData.tags ?? [],
    is_eggless: productData.is_eggless ?? false,
    is_bestseller: productData.is_bestseller ?? false,
    in_stock: productData.in_stock ?? true,
    sort_order: productData.sort_order ?? db.products.length + 1,
    created_at: existingIdx >= 0 ? db.products[existingIdx].created_at : now,
    updated_at: now,
  };

  if (existingIdx >= 0) {
    db.products[existingIdx] = savedProduct;
  } else {
    db.products.push(savedProduct);
  }

  if (productData.variants) {
    db.variants = db.variants.filter((v) => v.product_id !== id);
    const newVars: ProductVariant[] = productData.variants.map((v, idx) => ({
      id: v.id || `var-${id}-${idx + 1}`,
      product_id: id,
      label: v.label || 'Box of 4',
      pieces: v.pieces ?? 4,
      price_inr: v.price_inr ?? 480,
      compare_at_inr: v.compare_at_inr ?? null,
      in_stock: v.in_stock ?? true,
      sort_order: v.sort_order ?? idx + 1,
    }));
    db.variants.push(...newVars);
  }

  writeLocalDb(db);
  return (await getProductBySlug(savedProduct.slug))!;
}

export async function deleteProduct(productId: string): Promise<void> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { error } = await sb.from('products').delete().eq('id', productId);
    if (error) throw new Error(error.message);
    return;
  }
  const db = readLocalDb();
  db.products = db.products.filter((p) => p.id !== productId);
  db.variants = db.variants.filter((v) => v.product_id !== productId);
  writeLocalDb(db);
}

export async function getDeliverySlots(onlyActive = true): Promise<DeliverySlot[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    let q = sb
      .from('delivery_slots')
      .select('*')
      .order('sort_order', { ascending: true });
    if (onlyActive) q = q.eq('is_active', true);
    const { data } = await q;
    return (data as DeliverySlot[]) ?? [];
  }
  const slots = [...readLocalDb().slots].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  return onlyActive ? slots.filter((s) => s.is_active) : slots;
}

export async function saveDeliverySlot(
  slot: Partial<DeliverySlot> & { label: string }
): Promise<DeliverySlot> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data, error } = await sb
      .from('delivery_slots')
      .upsert(slot)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as DeliverySlot;
  }
  const db = readLocalDb();
  const id = slot.id || `slot-${Date.now()}`;
  const idx = db.slots.findIndex((s) => s.id === id);
  const record: DeliverySlot = {
    id,
    label: slot.label,
    start_hour: slot.start_hour ?? 11,
    end_hour: slot.end_hour ?? 14,
    is_active: slot.is_active ?? true,
    sort_order: slot.sort_order ?? db.slots.length + 1,
  };
  if (idx >= 0) db.slots[idx] = record;
  else db.slots.push(record);
  writeLocalDb(db);
  return record;
}

export async function deleteDeliverySlot(id: string): Promise<void> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    await sb.from('delivery_slots').delete().eq('id', id);
    return;
  }
  const db = readLocalDb();
  db.slots = db.slots.filter((s) => s.id !== id);
  writeLocalDb(db);
}

export async function getBlockedDates(): Promise<BlockedDate[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('blocked_dates')
      .select('*')
      .order('blocked_date', { ascending: true });
    return (data as BlockedDate[]) ?? [];
  }
  return [...readLocalDb().blockedDates].sort((a, b) =>
    a.blocked_date.localeCompare(b.blocked_date)
  );
}

export async function addBlockedDate(
  blockedDate: string,
  reason?: string
): Promise<BlockedDate> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data, error } = await sb
      .from('blocked_dates')
      .upsert({ blocked_date: blockedDate, reason: reason || null })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BlockedDate;
  }
  const db = readLocalDb();
  const existing = db.blockedDates.find((b) => b.blocked_date === blockedDate);
  if (existing) {
    existing.reason = reason || null;
    writeLocalDb(db);
    return existing;
  }
  const entry: BlockedDate = {
    id: `blk-${Date.now()}`,
    blocked_date: blockedDate,
    reason: reason || null,
    created_at: new Date().toISOString(),
  };
  db.blockedDates.push(entry);
  writeLocalDb(db);
  return entry;
}

export async function removeBlockedDate(id: string): Promise<void> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    await sb.from('blocked_dates').delete().eq('id', id);
    return;
  }
  const db = readLocalDb();
  db.blockedDates = db.blockedDates.filter((b) => b.id !== id);
  writeLocalDb(db);
}

export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('coupons')
      .select('*')
      .eq('code', normalized)
      .single();
    return (data as Coupon) ?? null;
  }
  return (
    readLocalDb().coupons.find((c) => c.code.toUpperCase() === normalized) ??
    null
  );
}

export async function getAllCoupons(): Promise<Coupon[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });
    return (data as Coupon[]) ?? [];
  }
  return [...readLocalDb().coupons];
}

export async function upsertCoupon(
  coupon: Partial<Coupon> & { code: string }
): Promise<Coupon> {
  const normalizedCode = coupon.code.trim().toUpperCase();
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data, error } = await sb
      .from('coupons')
      .upsert({
        ...coupon,
        code: normalizedCode,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Coupon;
  }
  const db = readLocalDb();
  const id = coupon.id || `coupon-${Date.now()}`;
  const idx = db.coupons.findIndex(
    (c) => c.id === id || c.code.toUpperCase() === normalizedCode
  );
  const record: Coupon = {
    id: idx >= 0 ? db.coupons[idx].id : id,
    code: normalizedCode,
    discount_type: coupon.discount_type ?? 'percentage',
    discount_value: coupon.discount_value ?? 10,
    min_order_inr: coupon.min_order_inr ?? 0,
    max_discount_inr: coupon.max_discount_inr ?? null,
    expires_at: coupon.expires_at ?? null,
    usage_limit: coupon.usage_limit ?? null,
    times_used: idx >= 0 ? db.coupons[idx].times_used : 0,
    is_active: coupon.is_active ?? true,
    created_at:
      idx >= 0 ? db.coupons[idx].created_at : new Date().toISOString(),
  };
  if (idx >= 0) db.coupons[idx] = record;
  else db.coupons.unshift(record);
  writeLocalDb(db);
  return record;
}

export async function deleteCoupon(id: string): Promise<void> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    await sb.from('coupons').delete().eq('id', id);
    return;
  }
  const db = readLocalDb();
  db.coupons = db.coupons.filter((c) => c.id !== id);
  writeLocalDb(db);
}

export async function incrementCouponUsage(code: string): Promise<void> {
  const coupon = await getCouponByCode(code);
  if (!coupon) return;
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    await sb
      .from('coupons')
      .update({ times_used: coupon.times_used + 1 })
      .eq('id', coupon.id);
    return;
  }
  const db = readLocalDb();
  const target = db.coupons.find((c) => c.id === coupon.id);
  if (target) {
    target.times_used += 1;
    writeLocalDb(db);
  }
}

export async function countOrdersForDate(dateStr: string): Promise<number> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { count } = await sb
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('delivery_date', dateStr)
      .neq('order_status', 'cancelled');
    return count ?? 0;
  }
  return readLocalDb().orders.filter(
    (o) => o.delivery_date === dateStr && o.order_status !== 'cancelled'
  ).length;
}

export async function createOrder(params: {
  order: Omit<Order, 'id' | 'created_at' | 'updated_at' | 'items'>;
  items: Array<Omit<OrderItem, 'id' | 'order_id'>>;
}): Promise<Order> {
  const { order, items } = params;
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    // Upsert customer record by phone
    const { data: existingCust } = await sb
      .from('customers')
      .select('id')
      .eq('phone', order.customer_phone)
      .maybeSingle();

    let customerId = existingCust?.id ?? null;
    if (!customerId) {
      const { data: newCust } = await sb
        .from('customers')
        .insert({
          name: order.customer_name,
          phone: order.customer_phone,
          email: order.customer_email,
          default_address: order.delivery_address,
          default_pincode: order.delivery_pincode,
          auth_user_id: order.auth_user_id,
        })
        .select('id')
        .single();
      customerId = newCust?.id ?? null;
    }

    const { data: createdOrder, error } = await sb
      .from('orders')
      .insert({ ...order, customer_id: customerId })
      .select()
      .single();
    if (error) throw new Error(error.message);

    const { data: createdItems, error: itemsError } = await sb
      .from('order_items')
      .insert(items.map((i) => ({ ...i, order_id: createdOrder.id })))
      .select();
    if (itemsError) throw new Error(itemsError.message);

    return {
      ...(createdOrder as Order),
      items: (createdItems as OrderItem[]) ?? [],
    };
  }

  const db = readLocalDb();
  const now = new Date().toISOString();

  let customer = db.customers.find((c) => c.phone === order.customer_phone);
  if (!customer) {
    customer = {
      id: `cust-${Date.now()}`,
      auth_user_id: order.auth_user_id,
      name: order.customer_name,
      phone: order.customer_phone,
      email: order.customer_email,
      default_address: order.delivery_address,
      default_pincode: order.delivery_pincode,
      created_at: now,
    };
    db.customers.push(customer);
  }

  const orderId = `ord-${Date.now()}`;
  const createdItems: OrderItem[] = items.map((item, idx) => ({
    ...item,
    id: `oi-${Date.now()}-${idx}`,
    order_id: orderId,
  }));

  const newOrder: Order = {
    ...order,
    id: orderId,
    customer_id: customer.id,
    created_at: now,
    updated_at: now,
    items: createdItems,
  };

  db.orders.unshift(newOrder);
  writeLocalDb(db);
  return newOrder;
}

export async function getOrders(): Promise<Order[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('orders')
      .select('*, items:order_items(*)')
      .order('created_at', { ascending: false });
    return (data as Order[]) ?? [];
  }
  return [...readLocalDb().orders].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
}

export async function getOrderById(id: string): Promise<Order | null> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('id', id)
      .single();
    return (data as Order) ?? null;
  }
  return readLocalDb().orders.find((o) => o.id === id) ?? null;
}

export async function getOrderByNumberAndPhone(
  orderNumber: string,
  phone: string
): Promise<Order | null> {
  const cleanNum = orderNumber.trim().toUpperCase();
  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('order_number', cleanNum)
      .ilike('customer_phone', `%${cleanPhone}`)
      .maybeSingle();
    return (data as Order) ?? null;
  }
  return (
    readLocalDb().orders.find(
      (o) =>
        o.order_number.toUpperCase() === cleanNum &&
        o.customer_phone.replace(/\D/g, '').slice(-10) === cleanPhone
    ) ?? null
  );
}

export async function getOrdersByCustomerContact(params: {
  email?: string | null;
  phone?: string | null;
}): Promise<Order[]> {
  const { email, phone } = params;
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    let q = sb
      .from('orders')
      .select('*, items:order_items(*)')
      .order('created_at', { ascending: false });
    if (email) q = q.eq('customer_email', email);
    else if (phone) q = q.ilike('customer_phone', `%${phone.slice(-10)}`);
    else return [];
    const { data } = await q;
    return (data as Order[]) ?? [];
  }
  const db = readLocalDb();
  return db.orders.filter(
    (o) =>
      (email && o.customer_email?.toLowerCase() === email.toLowerCase()) ||
      (phone && o.customer_phone.slice(-10) === phone.slice(-10))
  );
}

export async function updateOrderStatus(params: {
  orderId: string;
  order_status?: OrderStatus;
  payment_status?: PaymentStatus;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
}): Promise<Order | null> {
  const { orderId, ...patch } = params;
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('orders')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select('*, items:order_items(*)')
      .single();
    return (data as Order) ?? null;
  }
  const db = readLocalDb();
  const target = db.orders.find((o) => o.id === orderId);
  if (!target) return null;
  Object.assign(target, patch, { updated_at: new Date().toISOString() });
  writeLocalDb(db);
  return target;
}

export async function getOrderByRazorpayOrderId(
  razorpayOrderId: string
): Promise<Order | null> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('razorpay_order_id', razorpayOrderId)
      .maybeSingle();
    return (data as Order) ?? null;
  }
  return (
    readLocalDb().orders.find(
      (o) => o.razorpay_order_id === razorpayOrderId
    ) ?? null
  );
}

export async function getReviews(onlyApproved = true): Promise<Review[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    let q = sb
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });
    if (onlyApproved) q = q.eq('is_approved', true);
    const { data } = await q;
    return (data as Review[]) ?? [];
  }
  const list = [...readLocalDb().reviews].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
  return onlyApproved ? list.filter((r) => r.is_approved) : list;
}

export async function createReview(input: {
  product_id?: string | null;
  customer_name: string;
  rating: number;
  comment: string;
}): Promise<Review> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data, error } = await sb
      .from('reviews')
      .insert({ ...input, is_approved: false })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Review;
  }
  const db = readLocalDb();
  const review: Review = {
    id: `rev-${Date.now()}`,
    product_id: input.product_id ?? null,
    customer_name: input.customer_name,
    rating: input.rating,
    comment: input.comment,
    is_approved: false,
    created_at: new Date().toISOString(),
  };
  db.reviews.unshift(review);
  writeLocalDb(db);
  return review;
}

export async function setReviewApproval(
  id: string,
  isApproved: boolean
): Promise<void> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    await sb
      .from('reviews')
      .update({ is_approved: isApproved })
      .eq('id', id);
    return;
  }
  const db = readLocalDb();
  const rev = db.reviews.find((r) => r.id === id);
  if (rev) {
    rev.is_approved = isApproved;
    writeLocalDb(db);
  }
}

export async function getCustomers(): Promise<Customer[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    return (data as Customer[]) ?? [];
  }
  return [...readLocalDb().customers];
}

export async function createBulkEnquiry(
  input: Omit<BulkEnquiry, 'id' | 'status' | 'created_at'>
): Promise<BulkEnquiry> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data, error } = await sb
      .from('bulk_enquiries')
      .insert({ ...input, status: 'new' })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as BulkEnquiry;
  }
  const db = readLocalDb();
  const entry: BulkEnquiry = {
    ...input,
    id: `enq-${Date.now()}`,
    status: 'new',
    created_at: new Date().toISOString(),
  };
  db.bulkEnquiries.unshift(entry);
  writeLocalDb(db);
  return entry;
}

export async function getBulkEnquiries(): Promise<BulkEnquiry[]> {
  if (useSupabase()) {
    const sb = createAdminSupabaseClient()!;
    const { data } = await sb
      .from('bulk_enquiries')
      .select('*')
      .order('created_at', { ascending: false });
    return (data as BulkEnquiry[]) ?? [];
  }
  return [...readLocalDb().bulkEnquiries];
}
