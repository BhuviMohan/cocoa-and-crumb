-- =============================================================================
-- 002_rls_policies.sql
-- Row Level Security Policies
-- =============================================================================

-- Helper function to check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE auth_user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enable RLS on all tables
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bulk_enquiries ENABLE ROW LEVEL SECURITY;

-- Public read access for catalog & storefront config
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Public read variants" ON product_variants FOR SELECT USING (true);
CREATE POLICY "Public read active slots" ON delivery_slots FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Public read blocked dates" ON blocked_dates FOR SELECT USING (true);
CREATE POLICY "Public read settings" ON settings FOR SELECT USING (true);
CREATE POLICY "Public read approved reviews" ON reviews FOR SELECT USING (is_approved = true OR is_admin());

-- Customers can submit reviews (pending approval) and bulk enquiries
CREATE POLICY "Anyone can submit review" ON reviews FOR INSERT WITH CHECK (is_approved = false);
CREATE POLICY "Anyone can submit bulk enquiry" ON bulk_enquiries FOR INSERT WITH CHECK (true);

-- Customers can only read their own customer record & orders (authenticated via OTP)
CREATE POLICY "Customers read own profile" ON customers FOR SELECT USING (auth_user_id = auth.uid() OR is_admin());
CREATE POLICY "Customers read own orders" ON orders FOR SELECT USING (auth_user_id = auth.uid() OR is_admin());
CREATE POLICY "Customers read own order items" ON order_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
    AND (orders.auth_user_id = auth.uid() OR is_admin())
  )
);

-- Admin full management policies
CREATE POLICY "Admin manage categories" ON categories FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage products" ON products FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage variants" ON product_variants FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage customers" ON customers FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage coupons" ON coupons FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage orders" ON orders FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage order items" ON order_items FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage reviews" ON reviews FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage slots" ON delivery_slots FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage blocked dates" ON blocked_dates FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin manage settings" ON settings FOR ALL USING (is_admin()) WITH CHECK (is_admin());
CREATE POLICY "Admin read admin_users" ON admin_users FOR SELECT USING (is_admin());
CREATE POLICY "Admin manage bulk enquiries" ON bulk_enquiries FOR ALL USING (is_admin()) WITH CHECK (is_admin());
