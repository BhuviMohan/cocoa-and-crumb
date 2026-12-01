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

export const SEED_SETTINGS: BakerySettings = {
  id: 1,
  brand_name: 'Cocoa & Crumb',
  tagline: 'Small-Batch Fudgy Brownies, Baked Fresh to Order',
  is_shop_open: true,
  delivery_charge_inr: 60,
  free_delivery_threshold_inr: 999,
  min_lead_time_days: 1,
  daily_order_capacity: 15,
  upi_id: 'cocoaandcrumb@okaxis',
  whatsapp_number: '919384227162',
  instagram_handle: '_cocoa.crumb_',
  delivery_areas: 'All over Tamil Nadu & Karnataka',
};

export const SEED_CATEGORIES: Category[] = [
  {
    id: '11111111-1111-1111-1111-111111111101',
    name: 'Classic Fudge',
    slug: 'classic-fudge',
    description: 'Rich, dense, crackle-top dark chocolate brownies.',
    sort_order: 1,
  },
  {
    id: '11111111-1111-1111-1111-111111111102',
    name: 'Stuffed & Gooey',
    slug: 'stuffed-gooey',
    description: 'Indulgent centers of Nutella, Biscoff, or salted caramel.',
    sort_order: 2,
  },
  {
    id: '11111111-1111-1111-1111-111111111103',
    name: 'Eggless Specials',
    slug: 'eggless',
    description: '100% eggless brownies with the exact same fudgy chew.',
    sort_order: 3,
  },
  {
    id: '11111111-1111-1111-1111-111111111104',
    name: 'Gift Boxes',
    slug: 'gift-boxes',
    description: 'Curated assortments tied with satin ribbon & custom note.',
    sort_order: 4,
  },
];

export const SEED_PRODUCTS: Product[] = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    category_id: '11111111-1111-1111-1111-111111111101',
    name: 'Classic Belgian Dark Fudge',
    slug: 'classic-belgian-dark-fudge',
    short_description:
      'Crinkle-top 55% Belgian dark chocolate brownie with a molten fudge center.',
    description:
      'Our signature bake. Made with 55% Belgian dark couverture chocolate, cultured butter, and organic cane sugar. Baked until the edges are crisp and the center stays deeply fudgy.',
    ingredients:
      '55% Belgian Dark Chocolate, Cultured Butter, Free-Range Eggs, Unbleached Wheat Flour, Cane Sugar, Dutch Cocoa Powder, Vanilla Bean, Sea Salt',
    allergens: 'Contains Wheat (Gluten), Dairy, Eggs.',
    image_url: '/images/products/classic-fudge.jpg',
    gallery_urls: ['/images/products/classic-fudge.jpg'],
    tags: ['Bestseller', 'Dark Chocolate'],
    is_eggless: false,
    is_bestseller: true,
    in_stock: true,
    sort_order: 1,
  },
  {
    id: '22222222-2222-2222-2222-222222222202',
    category_id: '11111111-1111-1111-1111-111111111101',
    name: 'Roasted Kashmiri Walnut Fudge',
    slug: 'roasted-kashmiri-walnut-fudge',
    short_description:
      'Toasted Kashmiri walnuts folded into velvety dark chocolate batter.',
    description:
      'Earthy, crunchy roasted Kashmiri walnuts generously studded throughout our signature dark chocolate batter, finished with flaky Maldon sea salt.',
    ingredients:
      'Dark Chocolate, Kashmiri Walnuts, Butter, Eggs, Wheat Flour, Brown Sugar, Cocoa Powder, Sea Salt',
    allergens: 'Contains Tree Nuts (Walnuts), Wheat (Gluten), Dairy, Eggs.',
    image_url: '/images/products/walnut-fudge.jpg',
    gallery_urls: ['/images/products/walnut-fudge.jpg'],
    tags: ['Nutty', 'Bestseller'],
    is_eggless: false,
    is_bestseller: true,
    in_stock: true,
    sort_order: 2,
  },
  {
    id: '22222222-2222-2222-2222-222222222203',
    category_id: '11111111-1111-1111-1111-111111111102',
    name: 'Nutella Hazelnut Stuffed',
    slug: 'nutella-hazelnut-stuffed',
    short_description:
      'Thick ribbon of warm Nutella baked right into the heart of every square.',
    description:
      'Two layers of dark chocolate fudge batter hugging a generous core of pure Nutella hazelnut spread, topped with roasted Piedmont hazelnuts.',
    ingredients:
      'Dark Chocolate, Nutella (Hazelnuts, Cocoa, Skim Milk), Butter, Eggs, Wheat Flour, Sugar, Roasted Hazelnuts',
    allergens:
      'Contains Tree Nuts (Hazelnuts), Wheat (Gluten), Dairy, Eggs, Soy.',
    image_url: '/images/products/nutella-stuffed.jpg',
    gallery_urls: ['/images/products/nutella-stuffed.jpg'],
    tags: ['Bestseller', 'Nutty', 'Stuffed'],
    is_eggless: false,
    is_bestseller: true,
    in_stock: true,
    sort_order: 3,
  },
  {
    id: '22222222-2222-2222-2222-222222222204',
    category_id: '11111111-1111-1111-1111-111111111103',
    name: 'Eggless Belgian Chocolate Chunk',
    slug: 'eggless-belgian-chocolate-chunk',
    short_description:
      '100% eggless, impossibly gooey, and loaded with semi-sweet chocolate chunks.',
    description:
      'Crafted without eggs using slow-simmered milk solids and Belgian couverture chunks so every bite is rich, dense, and melt-in-the-mouth.',
    ingredients:
      'Belgian Dark Chocolate, Condensed Milk, Cultured Butter, Wheat Flour, Cocoa Powder, Raw Sugar, Vanilla Extract',
    allergens: 'Contains Wheat (Gluten), Dairy. 100% Eggless.',
    image_url: '/images/products/eggless-fudge.jpg',
    gallery_urls: ['/images/products/eggless-fudge.jpg'],
    tags: ['Eggless', 'Bestseller'],
    is_eggless: true,
    is_bestseller: true,
    in_stock: true,
    sort_order: 4,
  },
  {
    id: '22222222-2222-2222-2222-222222222205',
    category_id: '11111111-1111-1111-1111-111111111102',
    name: 'Salted Caramel & Espresso Swirl',
    slug: 'salted-caramel-espresso-swirl',
    short_description:
      'House-made sea-salted caramel marbled with single-origin Chikmagalur espresso.',
    description:
      'Bold South Indian espresso deepens the cocoa notes while ribbons of house-cooked salted caramel bring a buttery, sweet-salty finish.',
    ingredients:
      'Dark Chocolate, Heavy Cream, Butter, Chikmagalur Espresso, Sea Salt, Eggs, Wheat Flour, Sugar',
    allergens: 'Contains Wheat (Gluten), Dairy, Eggs.',
    image_url: '/images/products/salted-caramel.jpg',
    gallery_urls: ['/images/products/salted-caramel.jpg'],
    tags: ['Signature', 'Coffee'],
    is_eggless: false,
    is_bestseller: false,
    in_stock: true,
    sort_order: 5,
  },
  {
    id: '22222222-2222-2222-2222-222222222206',
    category_id: '11111111-1111-1111-1111-111111111104',
    name: 'The Celebration Assortment Box',
    slug: 'celebration-assortment-box',
    short_description:
      'A curated gift box of Classic, Walnut, Nutella & Salted Caramel brownies.',
    description:
      'Presented in our keepsake kraft & gold-foil gift box with a satin ribbon and complimentary handwritten card. Ideal for birthdays, anniversaries, and thank-yous.',
    ingredients:
      'Assorted Classic Fudge, Kashmiri Walnut, Nutella Stuffed, and Salted Caramel Brownies.',
    allergens:
      'Contains Wheat (Gluten), Dairy, Eggs, Tree Nuts (Walnuts, Hazelnuts).',
    image_url: '/images/products/gift-box.jpg',
    gallery_urls: ['/images/products/gift-box.jpg'],
    tags: ['Gift Box', 'Bestseller'],
    is_eggless: false,
    is_bestseller: true,
    in_stock: true,
    sort_order: 6,
  },
];

export const SEED_VARIANTS: ProductVariant[] = [
  { id: 'var-1-4', product_id: '22222222-2222-2222-2222-222222222201', label: 'Box of 4', pieces: 4, price_inr: 480, compare_at_inr: 520, in_stock: true, sort_order: 1 },
  { id: 'var-1-6', product_id: '22222222-2222-2222-2222-222222222201', label: 'Box of 6', pieces: 6, price_inr: 690, compare_at_inr: 750, in_stock: true, sort_order: 2 },
  { id: 'var-1-12', product_id: '22222222-2222-2222-2222-222222222201', label: 'Box of 12', pieces: 12, price_inr: 1320, compare_at_inr: 1440, in_stock: true, sort_order: 3 },

  { id: 'var-2-4', product_id: '22222222-2222-2222-2222-222222222202', label: 'Box of 4', pieces: 4, price_inr: 540, compare_at_inr: null, in_stock: true, sort_order: 1 },
  { id: 'var-2-6', product_id: '22222222-2222-2222-2222-222222222202', label: 'Box of 6', pieces: 6, price_inr: 780, compare_at_inr: null, in_stock: true, sort_order: 2 },
  { id: 'var-2-12', product_id: '22222222-2222-2222-2222-222222222202', label: 'Box of 12', pieces: 12, price_inr: 1480, compare_at_inr: null, in_stock: true, sort_order: 3 },

  { id: 'var-3-4', product_id: '22222222-2222-2222-2222-222222222203', label: 'Box of 4', pieces: 4, price_inr: 580, compare_at_inr: 620, in_stock: true, sort_order: 1 },
  { id: 'var-3-6', product_id: '22222222-2222-2222-2222-222222222203', label: 'Box of 6', pieces: 6, price_inr: 840, compare_at_inr: 900, in_stock: true, sort_order: 2 },
  { id: 'var-3-12', product_id: '22222222-2222-2222-2222-222222222203', label: 'Box of 12', pieces: 12, price_inr: 1590, compare_at_inr: 1720, in_stock: true, sort_order: 3 },

  { id: 'var-4-4', product_id: '22222222-2222-2222-2222-222222222204', label: 'Box of 4', pieces: 4, price_inr: 500, compare_at_inr: null, in_stock: true, sort_order: 1 },
  { id: 'var-4-6', product_id: '22222222-2222-2222-2222-222222222204', label: 'Box of 6', pieces: 6, price_inr: 720, compare_at_inr: null, in_stock: true, sort_order: 2 },
  { id: 'var-4-12', product_id: '22222222-2222-2222-2222-222222222204', label: 'Box of 12', pieces: 12, price_inr: 1380, compare_at_inr: null, in_stock: true, sort_order: 3 },

  { id: 'var-5-4', product_id: '22222222-2222-2222-2222-222222222205', label: 'Box of 4', pieces: 4, price_inr: 560, compare_at_inr: null, in_stock: true, sort_order: 1 },
  { id: 'var-5-6', product_id: '22222222-2222-2222-2222-222222222205', label: 'Box of 6', pieces: 6, price_inr: 810, compare_at_inr: null, in_stock: true, sort_order: 2 },
  { id: 'var-5-12', product_id: '22222222-2222-2222-2222-222222222205', label: 'Box of 12', pieces: 12, price_inr: 1540, compare_at_inr: null, in_stock: true, sort_order: 3 },

  { id: 'var-6-6', product_id: '22222222-2222-2222-2222-222222222206', label: 'Box of 6 (Assorted)', pieces: 6, price_inr: 890, compare_at_inr: 960, in_stock: true, sort_order: 1 },
  { id: 'var-6-12', product_id: '22222222-2222-2222-2222-222222222206', label: 'Box of 12 (Grand Gift)', pieces: 12, price_inr: 1690, compare_at_inr: 1850, in_stock: true, sort_order: 2 },
];

export const SEED_SLOTS: DeliverySlot[] = [
  { id: 'slot-1', label: '11:00 AM – 2:00 PM', start_hour: 11, end_hour: 14, is_active: true, sort_order: 1 },
  { id: 'slot-2', label: '3:00 PM – 6:00 PM', start_hour: 15, end_hour: 18, is_active: true, sort_order: 2 },
  { id: 'slot-3', label: '6:30 PM – 9:00 PM', start_hour: 18, end_hour: 21, is_active: true, sort_order: 3 },
];

export const SEED_COUPONS: Coupon[] = [
  {
    id: 'coupon-1',
    code: 'FIRST10',
    discount_type: 'percentage',
    discount_value: 10,
    min_order_inr: 450,
    max_discount_inr: 150,
    expires_at: null,
    usage_limit: 200,
    times_used: 12,
    is_active: true,
  },
  {
    id: 'coupon-2',
    code: 'FUDGE100',
    discount_type: 'flat',
    discount_value: 100,
    min_order_inr: 900,
    max_discount_inr: 100,
    expires_at: null,
    usage_limit: 100,
    times_used: 5,
    is_active: true,
  },
];

export const SEED_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    product_id: '22222222-2222-2222-2222-222222222203',
    customer_name: 'Riya Sharma',
    rating: 5,
    comment:
      "Ordered the Nutella Stuffed box for my sister's birthday—arrived warm, fudgy, and with the sweetest handwritten note!",
    is_approved: true,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'rev-2',
    product_id: '22222222-2222-2222-2222-222222222204',
    customer_name: 'Arjun Nair',
    rating: 5,
    comment:
      'The Eggless Belgian Chocolate Chunk brownies are unbelievable. Nobody at our office party could tell they were eggless.',
    is_approved: true,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'rev-3',
    product_id: '22222222-2222-2222-2222-222222222202',
    customer_name: 'Meera Krishnan',
    rating: 5,
    comment:
      'Proper crinkle top and not overly sweet. The Kashmiri Walnut fudge with evening coffee is my new weekend ritual.',
    is_approved: true,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
];

export const SEED_BLOCKED_DATES: BlockedDate[] = [];

export const SEED_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    auth_user_id: null,
    name: 'Riya Sharma',
    phone: '9876501234',
    email: 'riya.sharma@example.com',
    default_address: '14, Gandhi Road, West Tambaram, Chennai',
    default_pincode: '600063',
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

export const SEED_ORDERS: Order[] = [
  {
    id: 'ord-seed-1',
    order_number: 'CC-2026-1001',
    customer_id: 'cust-1',
    auth_user_id: null,
    customer_name: 'Riya Sharma',
    customer_phone: '9876501234',
    customer_email: 'riya.sharma@example.com',
    fulfillment_type: 'delivery',
    delivery_address: '14, Gandhi Road, West Tambaram, Chennai',
    delivery_pincode: '600063',
    delivery_date: tomorrow,
    delivery_slot: '3:00 PM – 6:00 PM',
    subtotal_inr: 840,
    delivery_fee_inr: 60,
    discount_inr: 84,
    total_inr: 816,
    coupon_code: 'FIRST10',
    payment_method: 'razorpay',
    payment_status: 'paid',
    order_status: 'baking',
    razorpay_order_id: 'order_demo_1001',
    razorpay_payment_id: 'pay_demo_1001',
    notes: null,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    items: [
      {
        id: 'oi-1',
        order_id: 'ord-seed-1',
        product_id: '22222222-2222-2222-2222-222222222203',
        variant_id: 'var-3-6',
        product_name: 'Nutella Hazelnut Stuffed',
        variant_label: 'Box of 6',
        unit_price_inr: 840,
        quantity: 1,
        line_total_inr: 840,
        box_message: 'Happy Birthday Di!',
      },
    ],
  },
];

export const SEED_BULK_ENQUIRIES: BulkEnquiry[] = [];
