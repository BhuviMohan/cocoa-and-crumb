# Cocoa & Crumb — Artisanal Home-Bakery Web App

A mobile-first, production-ready e-commerce web application for a small-batch home brownie bakery built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase**, **Razorpay**, and **Resend**.

---

## Sensible Assumptions Made
1. **Brand, Baker & Location**: Named **Cocoa & Crumb** (*"Small-Batch Fudgy Brownies, Baked Fresh to Order"*), handled and baked by **Sinthuja Mohan** at **West Tambaram - 600063**, delivering **all over Tamil Nadu & Karnataka** (Contact: `+91 9384227162`, Email: `sinthumohan451@gmail.com`). You can customize store settings anytime via `.env.local` and the `/admin` Settings tab.
2. **Local Demo Mode**: If Supabase / Razorpay / Resend environment variables are left blank, the app automatically runs in **Local Demo Mode** using seeded data persisted to `.next/local-bakery-db.json` so you can test every feature immediately with `npm run dev`.
3. **Demo Credentials**:
   - **Admin Portal (`/admin`)**: `admin@cocoaandcrumb.in` / `brownielove`
   - **Customer OTP Login (`/account`)**: Demo OTP `123456`
   - **Sample Coupons**: `FIRST10` (10% off above ₹450) and `FUDGE100` (₹100 flat off above ₹900)
   - **Sample Order Tracking (`/track`)**: Order `CC-2026-1001`, Phone `9876501234`

---

## Quick Start (Local Development)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Run unit tests:
```bash
npm test
```

---

## Production Setup Guide

### 1. Supabase (Database, Auth & Storage)
1. Create a free project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run the migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/seed.sql`
3. Create a **public** Storage bucket named `product-images` for uploading brownie photos.
4. Create the owner account in **Authentication → Users** (email + password), copy the user's UUID, and insert it into `admin_users`:
   ```sql
   INSERT INTO admin_users (auth_user_id, email, role)
   VALUES ('<AUTH_USER_UUID>', 'sinthumohan451@gmail.com', 'owner');
   ```
5. Copy `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` into `.env.local` (or Vercel).

### 2. Razorpay (Test & Live Payments)
1. Sign up at [dashboard.razorpay.com](https://dashboard.razorpay.com) and switch to **Test Mode**.
2. Generate API keys under **Account & Settings → API Keys** and set `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. Configure a Webhook pointing to `https://yourdomain.com/api/webhooks/razorpay` for `payment.captured` and `payment.failed` events, and set `RAZORPAY_WEBHOOK_SECRET`.

### 3. Resend (Order Emails)
1. Create an API key at [resend.com](https://resend.com).
2. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `OWNER_NOTIFICATION_EMAIL`.

### 4. Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repo in [vercel.com](https://vercel.com).
3. Add all variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy! Vercel automatically builds and serves the Next.js App Router app, `sitemap.xml`, `robots.txt`, and PWA manifest.

---

## How the Owner Adds a Product & Manages an Order
- **Add/Edit a Brownie**: Log in at `/admin` → **Products** tab → **Add Brownie** → upload photo, set Box of 4/6/12 prices, and save. Toggle **In Stock / Sold Out** in one tap anytime.
- **Manage an Order**: Open `/admin` → **Orders** tab → filter by **Delivery Today** or **Upcoming** → tap **Baking**, **Out for Delivery**, or **Delivered** → tap **WhatsApp** to ping the customer or **Slip** to print a packing slip.

See [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) for a non-technical walkthrough.
