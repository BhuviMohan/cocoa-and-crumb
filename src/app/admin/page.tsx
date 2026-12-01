import React from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/auth/admin';
import {
  getAllCoupons,
  getBlockedDates,
  getBulkEnquiries,
  getCategories,
  getCustomers,
  getDeliverySlots,
  getOrders,
  getProducts,
  getReviews,
  getSettings,
} from '@/lib/data/repository';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }

  const [
    orders,
    products,
    categories,
    settings,
    slots,
    blockedDates,
    coupons,
    reviews,
    customers,
    bulkEnquiries,
  ] = await Promise.all([
    getOrders(),
    getProducts(),
    getCategories(),
    getSettings(),
    getDeliverySlots(false),
    getBlockedDates(),
    getAllCoupons(),
    getReviews(false),
    getCustomers(),
    getBulkEnquiries(),
  ]);

  return (
    <AdminDashboardClient
      adminEmail={admin.email}
      initialOrders={orders}
      initialProducts={products}
      categories={categories}
      initialSettings={settings}
      initialSlots={slots}
      initialBlockedDates={blockedDates}
      initialCoupons={coupons}
      initialReviews={reviews}
      customers={customers}
      bulkEnquiries={bulkEnquiries}
    />
  );
}
