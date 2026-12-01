'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  Package,
  CakeSlice,
  Settings as SettingsIcon,
  Tag,
  Users,
  Printer,
  MessageCircle,
  Plus,
  Trash2,
  Check,
  X,
  Upload,
  TrendingUp,
} from 'lucide-react';
import type {
  BakerySettings,
  BlockedDate,
  BulkEnquiry,
  Category,
  Coupon,
  Customer,
  DeliverySlot,
  Order,
  OrderStatus,
  Product,
  Review,
} from '@/types/database';
import { formatINR } from '@/lib/config';
import { useToast } from '@/components/providers/ToastProvider';
import { buildCustomerStatusWhatsAppLink } from '@/lib/notifications/whatsapp';

interface AdminDashboardProps {
  adminEmail: string;
  initialOrders: Order[];
  initialProducts: Product[];
  categories: Category[];
  initialSettings: BakerySettings;
  initialSlots: DeliverySlot[];
  initialBlockedDates: BlockedDate[];
  initialCoupons: Coupon[];
  initialReviews: Review[];
  customers: Customer[];
  bulkEnquiries: BulkEnquiry[];
}

type TabKey = 'overview' | 'orders' | 'products' | 'settings' | 'coupons' | 'community';

const ORDER_STATUSES: Array<{ value: OrderStatus; label: string }> = [
  { value: 'received', label: 'Received' },
  { value: 'baking', label: 'Baking' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function AdminDashboardClient({
  adminEmail,
  initialOrders,
  initialProducts,
  categories,
  initialSettings,
  initialSlots,
  initialBlockedDates,
  initialCoupons,
  initialReviews,
  customers,
  bulkEnquiries,
}: AdminDashboardProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<TabKey>('orders');
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [settings, setSettings] = useState<BakerySettings>(initialSettings);
  const [slots, setSlots] = useState<DeliverySlot[]>(initialSlots);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(initialBlockedDates);
  const [coupons, setCoupons] = useState<Coupon[]>(initialCoupons);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  // Order filters
  const [orderDateFilter, setOrderDateFilter] = useState<'all' | 'today' | 'upcoming'>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Blocked date input
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [newBlockedReason, setNewBlockedReason] = useState('');

  // New slot input
  const [newSlotLabel, setNewSlotLabel] = useState('');

  // New coupon input
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discount_type: 'percentage' as 'percentage' | 'flat',
    discount_value: 10,
    min_order_inr: 500,
    usage_limit: 50,
    expires_at: '',
  });

  const todayStr = new Date().toISOString().slice(0, 10);

  // Analytics
  const analytics = useMemo(() => {
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const todayRevenue = orders
      .filter(
        (o) =>
          o.created_at.slice(0, 10) === todayStr &&
          o.order_status !== 'cancelled'
      )
      .reduce((s, o) => s + o.total_inr, 0);

    const weekOrders = orders.filter(
      (o) => o.created_at >= weekAgo && o.order_status !== 'cancelled'
    ).length;

    const pendingOrders = orders.filter(
      (o) => o.order_status === 'received' || o.order_status === 'baking'
    ).length;

    const productCounts = new Map<string, number>();
    orders.forEach((o) => {
      if (o.order_status === 'cancelled') return;
      (o.items ?? []).forEach((i) => {
        productCounts.set(
          i.product_name,
          (productCounts.get(i.product_name) ?? 0) + i.quantity
        );
      });
    });

    const topProducts = [...productCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    return { todayRevenue, weekOrders, pendingOrders, topProducts };
  }, [orders, todayStr]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderDateFilter === 'today' && o.delivery_date !== todayStr) return false;
      if (orderDateFilter === 'upcoming' && o.delivery_date < todayStr) return false;
      if (orderStatusFilter !== 'all' && o.order_status !== orderStatusFilter)
        return false;
      if (paymentFilter !== 'all' && o.payment_status !== paymentFilter)
        return false;
      return true;
    });
  }, [orders, orderDateFilter, orderStatusFilter, paymentFilter, todayStr]);

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const handleOrderStatusChange = async (
    orderId: string,
    order_status: OrderStatus
  ) => {
    const res = await fetch('/api/admin/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, order_status }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      showToast(`Order marked as ${order_status.replace(/_/g, ' ')}`);
    } else {
      showToast('Could not update order', 'error');
    }
  };

  const handleToggleProductStock = async (product: Product) => {
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...product,
        in_stock: !product.in_stock,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      showToast(
        `${product.name} marked ${!product.in_stock ? 'In Stock' : 'Sold Out'}`
      );
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name) return;
    const slug =
      editingProduct.slug ||
      editingProduct.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...editingProduct,
        slug,
        variants: editingProduct.variants ?? [
          { label: 'Box of 4', pieces: 4, price_inr: 480, in_stock: true },
          { label: 'Box of 6', pieces: 6, price_inr: 690, in_stock: true },
        ],
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === data.product.id);
        return exists
          ? prev.map((p) => (p.id === data.product.id ? data.product : p))
          : [...prev, data.product];
      });
      setEditingProduct(null);
      showToast('Product saved!');
    } else {
      const err = await res.json();
      showToast(err.error || 'Failed to save product', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('Product removed');
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditingProduct((prev) => ({ ...prev, image_url: data.url }));
        showToast('Image uploaded!');
      } else {
        showToast(data.error || 'Upload failed', 'error');
      }
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveSettings = async (patch: Partial<BakerySettings>) => {
    const next = { ...settings, ...patch };
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: next }),
    });
    if (res.ok) {
      const data = await res.json();
      setSettings(data.settings);
      showToast('Bakery settings updated');
    }
  };

  const handleAddBlockedDate = async () => {
    if (!newBlockedDate) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'add_blocked_date',
        blocked_date: newBlockedDate,
        reason: newBlockedReason,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setBlockedDates((prev) => [...prev, data.blockedDate]);
      setNewBlockedDate('');
      setNewBlockedReason('');
      showToast('Date blocked');
    }
  };

  const handleRemoveBlockedDate = async (id: string) => {
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remove_blocked_date', id }),
    });
    setBlockedDates((prev) => prev.filter((b) => b.id !== id));
  };

  const handleAddSlot = async () => {
    if (!newSlotLabel.trim()) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_slot',
        slot: { label: newSlotLabel.trim(), is_active: true },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setSlots((prev) => [...prev, data.slot]);
      setNewSlotLabel('');
      showToast('Time slot added');
    }
  };

  const handleDeleteSlot = async (id: string) => {
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete_slot', id }),
    });
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newCoupon,
        expires_at: newCoupon.expires_at
          ? new Date(newCoupon.expires_at).toISOString()
          : null,
        is_active: true,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setCoupons((prev) => [data.coupon, ...prev]);
      setNewCoupon({
        code: '',
        discount_type: 'percentage',
        discount_value: 10,
        min_order_inr: 500,
        usage_limit: 50,
        expires_at: '',
      });
      showToast(`Coupon ${data.coupon.code} created`);
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    await fetch(`/api/admin/coupons?id=${id}`, { method: 'DELETE' });
    setCoupons((prev) => prev.filter((c) => c.id !== id));
  };

  const handleReviewApproval = async (id: string, is_approved: boolean) => {
    const res = await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_approved }),
    });
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, is_approved } : r))
      );
      showToast(is_approved ? 'Review approved & visible' : 'Review hidden');
    }
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'orders', label: 'Orders', icon: Package },
    { key: 'overview', label: 'Analytics', icon: TrendingUp },
    { key: 'products', label: 'Products', icon: CakeSlice },
    { key: 'settings', label: 'Settings', icon: SettingsIcon },
    { key: 'coupons', label: 'Coupons', icon: Tag },
    { key: 'community', label: 'Customers & Reviews', icon: Users },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#3E2723]/10 shadow-xs">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#C68642]">
            Owner Dashboard
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#3E2723]">
            {settings.brand_name} Kitchen
          </h1>
          <p className="text-xs text-[#795548]">Signed in as {adminEmail}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              handleSaveSettings({ is_shop_open: !settings.is_shop_open })
            }
            className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
              settings.is_shop_open
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-red-100 text-red-800 border border-red-300'
            }`}
          >
            {settings.is_shop_open ? '● Shop Open' : '○ Shop Closed'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F5EBDD] hover:bg-[#EBD9C1] text-[#3E2723] text-xs font-semibold"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Mobile-scrollable Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
              activeTab === tab.key
                ? 'bg-[#3E2723] text-[#FFF8F0]'
                : 'bg-white text-[#5D4037] border border-[#3E2723]/10 hover:bg-[#F5EBDD]'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW / ANALYTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10">
              <p className="text-xs font-semibold text-[#795548]">
                Today&apos;s Revenue
              </p>
              <p className="font-serif text-3xl font-bold text-[#3E2723] mt-1">
                {formatINR(analytics.todayRevenue)}
              </p>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10">
              <p className="text-xs font-semibold text-[#795548]">
                Orders This Week
              </p>
              <p className="font-serif text-3xl font-bold text-[#3E2723] mt-1">
                {analytics.weekOrders}
              </p>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10">
              <p className="text-xs font-semibold text-[#795548]">
                Pending / Baking
              </p>
              <p className="font-serif text-3xl font-bold text-[#C68642] mt-1">
                {analytics.pendingOrders}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10">
            <h2 className="font-serif text-xl font-bold text-[#3E2723] mb-4">
              Top-Selling Brownies
            </h2>
            {analytics.topProducts.length === 0 ? (
              <p className="text-sm text-[#795548]">No orders yet.</p>
            ) : (
              <div className="space-y-3">
                {analytics.topProducts.map(([name, qty]) => (
                  <div
                    key={name}
                    className="flex items-center justify-between py-2 border-b border-[#3E2723]/10 last:border-0 text-sm"
                  >
                    <span className="font-semibold text-[#3E2723]">{name}</span>
                    <span className="px-3 py-1 rounded-full bg-[#FFF8F0] text-[#C68642] font-bold text-xs">
                      {qty} boxes sold
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-[#3E2723]/10 flex flex-wrap gap-3">
            <select
              aria-label="Filter by date"
              value={orderDateFilter}
              onChange={(e) =>
                setOrderDateFilter(e.target.value as 'all' | 'today' | 'upcoming')
              }
              className="px-3 py-2 rounded-xl border border-[#3E2723]/15 text-xs font-semibold bg-[#FFF8F0]"
            >
              <option value="all">All Dates</option>
              <option value="today">Delivery Today</option>
              <option value="upcoming">Upcoming</option>
            </select>

            <select
              aria-label="Filter by order status"
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#3E2723]/15 text-xs font-semibold bg-[#FFF8F0]"
            >
              <option value="all">All Statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by payment status"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#3E2723]/15 text-xs font-semibold bg-[#FFF8F0]"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="cod_pending">COD Pending</option>
              <option value="pending">Online Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center text-sm text-[#795548] border border-[#3E2723]/10">
              No orders match the selected filters.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-3xl p-5 border border-[#3E2723]/10 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif font-bold text-lg text-[#3E2723]">
                          {order.order_number}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                            order.payment_status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.payment_status === 'failed'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.payment_method.toUpperCase()} •{' '}
                          {order.payment_status.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#5D4037] mt-0.5">
                        {order.customer_name} • {order.customer_phone}
                      </p>
                      <p className="text-xs text-[#795548] mt-0.5">
                        {order.fulfillment_type.toUpperCase()} on{' '}
                        <strong>{order.delivery_date}</strong> ({order.delivery_slot})
                      </p>
                      {order.delivery_address && (
                        <p className="text-xs text-[#795548]">
                          {order.delivery_address} {order.delivery_pincode}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-lg text-[#3E2723] block">
                        {formatINR(order.total_inr)}
                      </span>
                      <div className="flex items-center gap-2 mt-2 justify-end">
                        <a
                          href={buildCustomerStatusWhatsAppLink(order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#25D366] text-white text-xs font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <Link
                          href={`/admin/orders/${order.id}/slip`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F5EBDD] text-[#3E2723] text-xs font-semibold"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Slip
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="bg-[#FFF8F0] rounded-2xl p-3 text-xs space-y-1">
                    {(order.items ?? []).map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          <strong>{item.quantity}×</strong> {item.product_name} (
                          {item.variant_label})
                          {item.box_message && (
                            <em className="text-[#C68642] ml-2">
                              Note: &ldquo;{item.box_message}&rdquo;
                            </em>
                          )}
                        </span>
                        <span>{formatINR(item.line_total_inr)}</span>
                      </div>
                    ))}
                  </div>

                  {/* One-tap status buttons */}
                  <div className="flex flex-wrap gap-2">
                    {ORDER_STATUSES.map((st) => (
                      <button
                        key={st.value}
                        type="button"
                        onClick={() =>
                          handleOrderStatusChange(order.id, st.value)
                        }
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                          order.order_status === st.value
                            ? 'bg-[#3E2723] text-[#FFF8F0]'
                            : 'bg-[#F5EBDD]/60 text-[#5D4037] hover:bg-[#F5EBDD]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-serif text-xl font-bold text-[#3E2723]">
              Brownie Catalog ({products.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setEditingProduct({
                  name: '',
                  slug: '',
                  category_id: categories[0]?.id ?? null,
                  short_description: '',
                  description: '',
                  ingredients: '',
                  allergens: '',
                  image_url: '/images/products/classic-fudge.jpg',
                  tags: [],
                  is_eggless: false,
                  is_bestseller: false,
                  in_stock: true,
                  sort_order: products.length + 1,
                  variants: [
                    {
                      id: '',
                      product_id: '',
                      label: 'Box of 4',
                      pieces: 4,
                      price_inr: 480,
                      compare_at_inr: null,
                      in_stock: true,
                      sort_order: 1,
                    },
                    {
                      id: '',
                      product_id: '',
                      label: 'Box of 6',
                      pieces: 6,
                      price_inr: 690,
                      compare_at_inr: null,
                      in_stock: true,
                      sort_order: 2,
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C68642] hover:bg-[#B07232] text-white px-4 py-2.5 text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              Add Brownie
            </button>
          </div>

          {editingProduct && (
            <form
              onSubmit={handleSaveProduct}
              className="bg-white rounded-3xl p-6 border-2 border-[#C68642] space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-serif text-lg font-bold text-[#3E2723]">
                  {editingProduct.id ? 'Edit Brownie' : 'New Brownie'}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="p-1.5 rounded-full hover:bg-[#F5EBDD]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Name *</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name || ''}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={editingProduct.category_id || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category_id: e.target.value || null,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={editingProduct.short_description || ''}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      short_description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Image URL or Upload
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingProduct.image_url || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          image_url: e.target.value,
                        })
                      }
                      className="flex-1 px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
                    />
                    <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#F5EBDD] text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingImg ? '...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editingProduct.sort_order ?? 1}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        sort_order: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-semibold">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.is_eggless)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        is_eggless: e.target.checked,
                      })
                    }
                  />
                  100% Eggless
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(editingProduct.is_bestseller)}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        is_bestseller: e.target.checked,
                      })
                    }
                  />
                  Bestseller
                </label>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#3E2723] text-white text-xs font-semibold"
              >
                Save Brownie
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-3xl p-4 border border-[#3E2723]/10 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-serif font-bold text-[#3E2723] truncate">
                    {p.name}
                  </p>
                  <p className="text-xs text-[#795548]">
                    {(p.variants ?? []).map((v) => `${v.label}: ₹${v.price_inr}`).join(' • ')}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleProductStock(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold ${
                      p.in_stock
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {p.in_stock ? 'In Stock' : 'Sold Out'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(p)}
                    className="px-3 py-1.5 rounded-full bg-[#F5EBDD] text-[#3E2723] text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    aria-label={`Delete ${p.name}`}
                    className="p-1.5 text-[#795548] hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS TAB */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#3E2723]">
              Store &amp; Delivery Settings
            </h2>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  value={settings.delivery_charge_inr}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      delivery_charge_inr: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Free Delivery Above (₹)
                </label>
                <input
                  type="number"
                  value={settings.free_delivery_threshold_inr}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      free_delivery_threshold_inr: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Min Lead Time (Days)
                </label>
                <input
                  type="number"
                  value={settings.min_lead_time_days}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      min_lead_time_days: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Daily Order Capacity
                </label>
                <input
                  type="number"
                  value={settings.daily_order_capacity}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      daily_order_capacity: Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">UPI ID</label>
                <input
                  type="text"
                  value={settings.upi_id}
                  onChange={(e) =>
                    setSettings({ ...settings, upi_id: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      whatsapp_number: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSaveSettings(settings)}
              className="px-6 py-2.5 rounded-full bg-[#3E2723] text-white text-xs font-semibold"
            >
              Save Settings
            </button>
          </div>

          <div className="space-y-6">
            {/* Blocked Dates */}
            <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-3">
              <h3 className="font-serif text-lg font-bold text-[#3E2723]">
                Blocked Dates
              </h3>
              <div className="flex flex-wrap gap-2">
                <input
                  type="date"
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#3E2723]/20 text-xs"
                />
                <input
                  type="text"
                  placeholder="Reason (optional)"
                  value={newBlockedReason}
                  onChange={(e) => setNewBlockedReason(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[#3E2723]/20 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddBlockedDate}
                  className="px-4 py-2 rounded-xl bg-[#C68642] text-white text-xs font-semibold"
                >
                  Block
                </button>
              </div>
              <div className="space-y-1.5">
                {blockedDates.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between text-xs bg-[#FFF8F0] px-3 py-2 rounded-xl"
                  >
                    <span>
                      <strong>{b.blocked_date}</strong>{' '}
                      {b.reason && `— ${b.reason}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBlockedDate(b.id)}
                      className="text-red-600 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Slots */}
            <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-3">
              <h3 className="font-serif text-lg font-bold text-[#3E2723]">
                Delivery Time Slots
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. 4:00 PM – 7:00 PM"
                  value={newSlotLabel}
                  onChange={(e) => setNewSlotLabel(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[#3E2723]/20 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddSlot}
                  className="px-4 py-2 rounded-xl bg-[#3E2723] text-white text-xs font-semibold"
                >
                  Add Slot
                </button>
              </div>
              <div className="space-y-1.5">
                {slots.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between text-xs bg-[#FFF8F0] px-3 py-2 rounded-xl"
                  >
                    <span>{s.label}</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteSlot(s.id)}
                      className="text-red-600 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COUPONS TAB */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-3"
          >
            <h2 className="font-serif text-xl font-bold text-[#3E2723]">
              Create Coupon
            </h2>
            <input
              type="text"
              required
              placeholder="Code (e.g. DIWALI20)"
              value={newCoupon.code}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm uppercase"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newCoupon.discount_type}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    discount_type: e.target.value as 'percentage' | 'flat',
                  })
                }
                className="px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
              <input
                type="number"
                min={1}
                value={newCoupon.discount_value}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    discount_value: Number(e.target.value),
                  })
                }
                placeholder="Value"
                className="px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={newCoupon.min_order_inr}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    min_order_inr: Number(e.target.value),
                  })
                }
                placeholder="Min Order ₹"
                className="px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
              />
              <input
                type="number"
                value={newCoupon.usage_limit}
                onChange={(e) =>
                  setNewCoupon({
                    ...newCoupon,
                    usage_limit: Number(e.target.value),
                  })
                }
                placeholder="Usage Limit"
                className="px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
              />
            </div>
            <input
              type="date"
              value={newCoupon.expires_at}
              onChange={(e) =>
                setNewCoupon({ ...newCoupon, expires_at: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#3E2723]/20 text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#C68642] text-white text-xs font-semibold"
            >
              Create Coupon
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-4 border border-[#3E2723]/10 flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-[#3E2723]">{c.code}</span>
                  <p className="text-xs text-[#795548]">
                    {c.discount_type === 'percentage'
                      ? `${c.discount_value}% off`
                      : `₹${c.discount_value} off`}{' '}
                    • Min ₹{c.min_order_inr} • Used {c.times_used}
                    {c.usage_limit ? `/${c.usage_limit}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCoupon(c.id)}
                  className="text-xs text-red-600 font-semibold"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CUSTOMERS & REVIEWS TAB */}
      {activeTab === 'community' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#3E2723]">
              Customer Reviews ({reviews.length})
            </h2>
            <div className="space-y-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-2xl bg-[#FFF8F0] border border-[#3E2723]/10 space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-sm text-[#3E2723]">
                      {rev.customer_name} ({rev.rating}★)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleReviewApproval(rev.id, !rev.is_approved)
                      }
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        rev.is_approved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      {rev.is_approved ? 'Approved' : 'Approve'}
                    </button>
                  </div>
                  <p className="text-xs text-[#5D4037]">{rev.comment}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#3E2723]">
                Customers ({customers.length})
              </h2>
              <div className="divide-y divide-[#3E2723]/10">
                {customers.map((c) => (
                  <div key={c.id} className="py-2.5 text-xs">
                    <p className="font-bold text-[#3E2723]">{c.name}</p>
                    <p className="text-[#795548]">
                      {c.phone} {c.email && `• ${c.email}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {bulkEnquiries.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-[#3E2723]/10 space-y-3">
                <h2 className="font-serif text-xl font-bold text-[#3E2723]">
                  Bulk Enquiries ({bulkEnquiries.length})
                </h2>
                {bulkEnquiries.map((e) => (
                  <div key={e.id} className="p-3 rounded-2xl bg-[#FFF8F0] text-xs">
                    <p className="font-bold text-[#3E2723]">
                      {e.name} ({e.phone}) — {e.estimated_boxes} boxes
                    </p>
                    <p className="text-[#5D4037]">
                      {e.event_type} • {e.event_date || 'Date flexible'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
