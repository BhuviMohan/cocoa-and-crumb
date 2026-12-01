export type FulfillmentType = 'delivery' | 'pickup';
export type PaymentMethod = 'razorpay' | 'cod';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cod_pending';
export type OrderStatus =
  | 'received'
  | 'baking'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at?: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  label: string;
  pieces: number;
  price_inr: number;
  compare_at_inr: number | null;
  in_stock: boolean;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  ingredients: string;
  allergens: string;
  image_url: string;
  gallery_urls: string[];
  tags: string[];
  is_eggless: boolean;
  is_bestseller: boolean;
  in_stock: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
  variants?: ProductVariant[];
  category?: Category | null;
}

export interface Customer {
  id: string;
  auth_user_id: string | null;
  name: string;
  phone: string;
  email: string | null;
  default_address: string | null;
  default_pincode: string | null;
  created_at: string;
}

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  min_order_inr: number;
  max_discount_inr: number | null;
  expires_at: string | null;
  usage_limit: number | null;
  times_used: number;
  is_active: boolean;
  created_at?: string;
}

export interface DeliverySlot {
  id: string;
  label: string;
  start_hour: number;
  end_hour: number;
  is_active: boolean;
  sort_order: number;
}

export interface BlockedDate {
  id: string;
  blocked_date: string; // YYYY-MM-DD
  reason: string | null;
  created_at?: string;
}

export interface BakerySettings {
  id: number;
  brand_name: string;
  tagline: string;
  is_shop_open: boolean;
  delivery_charge_inr: number;
  free_delivery_threshold_inr: number;
  min_lead_time_days: number;
  daily_order_capacity: number;
  upi_id: string;
  whatsapp_number: string;
  instagram_handle: string;
  delivery_areas: string;
  updated_at?: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_label: string;
  unit_price_inr: number;
  quantity: number;
  line_total_inr: number;
  box_message: string | null;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  auth_user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  fulfillment_type: FulfillmentType;
  delivery_address: string | null;
  delivery_pincode: string | null;
  delivery_date: string; // YYYY-MM-DD
  delivery_slot: string;
  subtotal_inr: number;
  delivery_fee_inr: number;
  discount_inr: number;
  total_inr: number;
  coupon_code: string | null;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface Review {
  id: string;
  product_id: string | null;
  customer_name: string;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

export interface BulkEnquiry {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  event_type: string;
  estimated_boxes: number;
  event_date: string | null;
  message: string | null;
  status: 'new' | 'contacted' | 'closed';
  created_at: string;
}

export interface CartItem {
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl: string;
  variantId: string;
  variantLabel: string;
  unitPriceInr: number;
  quantity: number;
  boxMessage?: string;
}
