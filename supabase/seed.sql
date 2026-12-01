-- =============================================================================
-- seed.sql
-- Seed data for Cocoa & Crumb (6 sample brownie products, 3 reviews, slots, etc.)
-- =============================================================================

-- Settings
INSERT INTO settings (id, brand_name, tagline, is_shop_open, delivery_charge_inr, free_delivery_threshold_inr, min_lead_time_days, daily_order_capacity, upi_id, whatsapp_number, instagram_handle, delivery_areas)
VALUES (
  1,
  'Cocoa & Crumb',
  'Small-Batch Fudgy Brownies, Baked Fresh to Order',
  TRUE,
  60,
  999,
  1,
  15,
  'cocoaandcrumb@okaxis',
  '919384227162',
  '_cocoa.crumb_',
  'All over Tamil Nadu & Karnataka'
) ON CONFLICT (id) DO NOTHING;

-- Categories
INSERT INTO categories (id, name, slug, description, sort_order) VALUES
  ('11111111-1111-1111-1111-111111111101', 'Classic Fudge', 'classic-fudge', 'Rich, dense, crackle-top dark chocolate brownies.', 1),
  ('11111111-1111-1111-1111-111111111102', 'Stuffed & Gooey', 'stuffed-gooey', 'Indulgent centers of Nutella, Biscoff, or salted caramel.', 2),
  ('11111111-1111-1111-1111-111111111103', 'Eggless Specials', 'eggless', '100% eggless brownies with the exact same fudgy chew.', 3),
  ('11111111-1111-1111-1111-111111111104', 'Gift Boxes', 'gift-boxes', 'Curated assortments tied with satin ribbon & custom note.', 4)
ON CONFLICT (slug) DO NOTHING;

-- Products (6 sample brownies)
INSERT INTO products (id, category_id, name, slug, short_description, description, ingredients, allergens, image_url, gallery_urls, tags, is_eggless, is_bestseller, in_stock, sort_order) VALUES
  (
    '22222222-2222-2222-2222-222222222201',
    '11111111-1111-1111-1111-111111111101',
    'Classic Belgian Dark Fudge',
    'classic-belgian-dark-fudge',
    'Crinkle-top 55% Belgian dark chocolate brownie with a molten fudge center.',
    'Our signature bake. Made with 55% Belgian dark couverture chocolate, cultured butter, and organic cane sugar. Baked until the edges are crisp and the center stays deeply fudgy.',
    '55% Belgian Dark Chocolate, Cultured Butter, Free-Range Eggs, Unbleached Wheat Flour, Cane Sugar, Dutch Cocoa Powder, Vanilla Bean, Sea Salt',
    'Contains Wheat (Gluten), Dairy, Eggs.',
    '/images/products/classic-fudge.jpg',
    ARRAY['/images/products/classic-fudge.jpg'],
    ARRAY['Bestseller', 'Dark Chocolate'],
    FALSE, TRUE, TRUE, 1
  ),
  (
    '22222222-2222-2222-2222-222222222202',
    '11111111-1111-1111-1111-111111111101',
    'Roasted Kashmiri Walnut Fudge',
    'roasted-kashmiri-walnut-fudge',
    'Toasted Kashmiri walnuts folded into velvety dark chocolate batter.',
    'Earthy, crunchy roasted Kashmiri walnuts generously studded throughout our signature dark chocolate batter, finished with flaky Maldon sea salt.',
    'Dark Chocolate, Kashmiri Walnuts, Butter, Eggs, Wheat Flour, Brown Sugar, Cocoa Powder, Sea Salt',
    'Contains Tree Nuts (Walnuts), Wheat (Gluten), Dairy, Eggs.',
    '/images/products/walnut-fudge.jpg',
    ARRAY['/images/products/walnut-fudge.jpg'],
    ARRAY['Nutty', 'Bestseller'],
    FALSE, TRUE, TRUE, 2
  ),
  (
    '22222222-2222-2222-2222-222222222203',
    '11111111-1111-1111-1111-111111111102',
    'Nutella Hazelnut Stuffed',
    'nutella-hazelnut-stuffed',
    'Thick ribbon of warm Nutella baked right into the heart of every square.',
    'Two layers of dark chocolate fudge batter hugging a generous core of pure Nutella hazelnut spread, topped with roasted Piedmont hazelnuts.',
    'Dark Chocolate, Nutella (Hazelnuts, Cocoa, Skim Milk), Butter, Eggs, Wheat Flour, Sugar, Roasted Hazelnuts',
    'Contains Tree Nuts (Hazelnuts), Wheat (Gluten), Dairy, Eggs, Soy.',
    '/images/products/nutella-stuffed.jpg',
    ARRAY['/images/products/nutella-stuffed.jpg'],
    ARRAY['Bestseller', 'Nutty', 'Stuffed'],
    FALSE, TRUE, TRUE, 3
  ),
  (
    '22222222-2222-2222-2222-222222222204',
    '11111111-1111-1111-1111-111111111103',
    'Eggless Belgian Chocolate Chunk',
    'eggless-belgian-chocolate-chunk',
    '100% eggless, impossibly gooey, and loaded with semi-sweet chocolate chunks.',
    'Crafted without eggs using slow-simmered milk solids and Belgian couverture chunks so every bite is rich, dense, and melt-in-the-mouth.',
    'Belgian Dark Chocolate, Condensed Milk, Cultured Butter, Wheat Flour, Cocoa Powder, Raw Sugar, Vanilla Extract',
    'Contains Wheat (Gluten), Dairy. 100% Eggless.',
    '/images/products/eggless-fudge.jpg',
    ARRAY['/images/products/eggless-fudge.jpg'],
    ARRAY['Eggless', 'Bestseller'],
    TRUE, TRUE, TRUE, 4
  ),
  (
    '22222222-2222-2222-2222-222222222205',
    '11111111-1111-1111-1111-111111111102',
    'Salted Caramel & Espresso Swirl',
    'salted-caramel-espresso-swirl',
    'House-made sea-salted caramel marbled with single-origin Chikmagalur espresso.',
    'Bold South Indian espresso deepens the cocoa notes while ribbons of house-cooked salted caramel bring a buttery, sweet-salty finish.',
    'Dark Chocolate, Heavy Cream, Butter, Chikmagalur Espresso, Sea Salt, Eggs, Wheat Flour, Sugar',
    'Contains Wheat (Gluten), Dairy, Eggs.',
    '/images/products/salted-caramel.jpg',
    ARRAY['/images/products/salted-caramel.jpg'],
    ARRAY['Signature', 'Coffee'],
    FALSE, FALSE, TRUE, 5
  ),
  (
    '22222222-2222-2222-2222-222222222206',
    '11111111-1111-1111-1111-111111111104',
    'The Celebration Assortment Box',
    'celebration-assortment-box',
    'A curated gift box of Classic, Walnut, Nutella & Salted Caramel brownies.',
    'Presented in our keepsake kraft & gold-foil gift box with a satin ribbon and complimentary handwritten card. Ideal for birthdays, anniversaries, and thank-yous.',
    'Assorted Classic Fudge, Kashmiri Walnut, Nutella Stuffed, and Salted Caramel Brownies.',
    'Contains Wheat (Gluten), Dairy, Eggs, Tree Nuts (Walnuts, Hazelnuts).',
    '/images/products/gift-box.jpg',
    ARRAY['/images/products/gift-box.jpg'],
    ARRAY['Gift Box', 'Bestseller'],
    FALSE, TRUE, TRUE, 6
  )
ON CONFLICT (slug) DO NOTHING;

-- Variants (Box of 4, 6, 12)
INSERT INTO product_variants (product_id, label, pieces, price_inr, compare_at_inr, in_stock, sort_order) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Box of 4', 4, 480, 520, TRUE, 1),
  ('22222222-2222-2222-2222-222222222201', 'Box of 6', 6, 690, 750, TRUE, 2),
  ('22222222-2222-2222-2222-222222222201', 'Box of 12', 12, 1320, 1440, TRUE, 3),

  ('22222222-2222-2222-2222-222222222202', 'Box of 4', 4, 540, NULL, TRUE, 1),
  ('22222222-2222-2222-2222-222222222202', 'Box of 6', 6, 780, NULL, TRUE, 2),
  ('22222222-2222-2222-2222-222222222202', 'Box of 12', 12, 1480, NULL, TRUE, 3),

  ('22222222-2222-2222-2222-222222222203', 'Box of 4', 4, 580, 620, TRUE, 1),
  ('22222222-2222-2222-2222-222222222203', 'Box of 6', 6, 840, 900, TRUE, 2),
  ('22222222-2222-2222-2222-222222222203', 'Box of 12', 12, 1590, 1720, TRUE, 3),

  ('22222222-2222-2222-2222-222222222204', 'Box of 4', 4, 500, NULL, TRUE, 1),
  ('22222222-2222-2222-2222-222222222204', 'Box of 6', 6, 720, NULL, TRUE, 2),
  ('22222222-2222-2222-2222-222222222204', 'Box of 12', 12, 1380, NULL, TRUE, 3),

  ('22222222-2222-2222-2222-222222222205', 'Box of 4', 4, 560, NULL, TRUE, 1),
  ('22222222-2222-2222-2222-222222222205', 'Box of 6', 6, 810, NULL, TRUE, 2),
  ('22222222-2222-2222-2222-222222222205', 'Box of 12', 12, 1540, NULL, TRUE, 3),

  ('22222222-2222-2222-2222-222222222206', 'Box of 6 (Assorted)', 6, 890, 960, TRUE, 1),
  ('22222222-2222-2222-2222-222222222206', 'Box of 12 (Grand Gift)', 12, 1690, 1850, TRUE, 2);

-- Delivery Slots
INSERT INTO delivery_slots (label, start_hour, end_hour, is_active, sort_order) VALUES
  ('11:00 AM – 2:00 PM', 11, 14, TRUE, 1),
  ('3:00 PM – 6:00 PM', 15, 18, TRUE, 2),
  ('6:30 PM – 9:00 PM', 18, 21, TRUE, 3);

-- Coupons
INSERT INTO coupons (code, discount_type, discount_value, min_order_inr, max_discount_inr, usage_limit, is_active) VALUES
  ('FIRST10', 'percentage', 10, 450, 150, 200, TRUE),
  ('FUDGE100', 'flat', 100, 900, 100, 100, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Reviews (3 approved sample reviews)
INSERT INTO reviews (customer_name, rating, comment, is_approved) VALUES
  ('Riya Sharma', 5, 'Ordered the Nutella Stuffed box for my sister''s birthday—arrived warm, fudgy, and with the sweetest handwritten note!', TRUE),
  ('Arjun Nair', 5, 'The Eggless Belgian Chocolate Chunk brownies are unbelievable. Nobody at our office party could tell they were eggless.', TRUE),
  ('Meera Krishnan', 5, 'Proper crinkle top and not overly sweet. The Kashmiri Walnut fudge with evening coffee is my new weekend ritual.', TRUE);
