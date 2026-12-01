import fs from 'fs';
import path from 'path';
import type {
  BakerySettings,
  BlockedDate,
  BulkEnquiry,
  Category,
  Coupon,
  Customer,
  DeliverySlot,
  Order,
  Product,
  ProductVariant,
  Review,
} from '@/types/database';
import {
  SEED_BLOCKED_DATES,
  SEED_BULK_ENQUIRIES,
  SEED_CATEGORIES,
  SEED_COUPONS,
  SEED_CUSTOMERS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SETTINGS,
  SEED_SLOTS,
  SEED_VARIANTS,
} from './seed-data';

export interface LocalDatabase {
  settings: BakerySettings;
  categories: Category[];
  products: Product[];
  variants: ProductVariant[];
  slots: DeliverySlot[];
  blockedDates: BlockedDate[];
  coupons: Coupon[];
  reviews: Review[];
  customers: Customer[];
  orders: Order[];
  bulkEnquiries: BulkEnquiry[];
}

const DB_PATH = path.join(process.cwd(), '.next', 'local-bakery-db.json');

function createInitialDb(): LocalDatabase {
  return {
    settings: { ...SEED_SETTINGS },
    categories: structuredClone(SEED_CATEGORIES),
    products: structuredClone(SEED_PRODUCTS),
    variants: structuredClone(SEED_VARIANTS),
    slots: structuredClone(SEED_SLOTS),
    blockedDates: structuredClone(SEED_BLOCKED_DATES),
    coupons: structuredClone(SEED_COUPONS),
    reviews: structuredClone(SEED_REVIEWS),
    customers: structuredClone(SEED_CUSTOMERS),
    orders: structuredClone(SEED_ORDERS),
    bulkEnquiries: structuredClone(SEED_BULK_ENQUIRIES),
  };
}

let memoryDb: LocalDatabase | null = null;

export function readLocalDb(): LocalDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as LocalDatabase;
      memoryDb = parsed;
      return parsed;
    }
  } catch {
    // Fallback to memoryDb
  }

  if (!memoryDb) {
    memoryDb = createInitialDb();
    writeLocalDb(memoryDb);
  }
  return memoryDb;
}

export function writeLocalDb(db: LocalDatabase): void {
  memoryDb = db;
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch {
    // In read-only serverless environments, keep in-memory
  }
}
