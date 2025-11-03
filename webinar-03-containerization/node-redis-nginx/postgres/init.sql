-- Database initialization script
-- This script runs automatically when the PostgreSQL container starts for the first time

-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    stock INTEGER DEFAULT 0 CHECK (stock >= 0),
    category VARCHAR(100),
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on category for faster queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_products_updated_at 
    BEFORE UPDATE ON products 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Seed initial data
INSERT INTO products (name, description, price, stock, category, image_url) VALUES
    ('Laptop Pro 15"', 'High-performance laptop with 16GB RAM and 512GB SSD', 1299.99, 25, 'Electronics', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'),
    ('Wireless Mouse', 'Ergonomic wireless mouse with precision tracking', 29.99, 150, 'Electronics', 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'),
    ('Mechanical Keyboard', 'RGB mechanical keyboard with Cherry MX switches', 149.99, 75, 'Electronics', 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400'),
    ('USB-C Hub', '7-in-1 USB-C hub with HDMI, USB 3.0, and SD card reader', 49.99, 200, 'Accessories', 'https://images.unsplash.com/photo-1625948515291-69613efd103f?w=400'),
    ('Noise-Cancelling Headphones', 'Premium over-ear headphones with active noise cancellation', 299.99, 50, 'Audio', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'),
    ('4K Monitor 27"', 'Ultra HD 4K monitor with IPS panel and HDR support', 449.99, 40, 'Electronics', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400'),
    ('Webcam HD', '1080p webcam with built-in microphone', 79.99, 100, 'Electronics', 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=400'),
    ('Desk Lamp LED', 'Adjustable LED desk lamp with touch controls', 39.99, 120, 'Office', 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400'),
    ('Standing Desk', 'Electric height-adjustable standing desk', 599.99, 15, 'Furniture', 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=400'),
    ('Ergonomic Chair', 'Premium ergonomic office chair with lumbar support', 399.99, 30, 'Furniture', 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=400'),
    ('Portable SSD 1TB', 'Fast external SSD with USB-C connectivity', 129.99, 85, 'Storage', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400'),
    ('Smartphone Stand', 'Adjustable aluminum smartphone stand', 24.99, 250, 'Accessories', 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400'),
    ('Cable Management Kit', 'Complete cable management solution for desks', 19.99, 300, 'Accessories', 'https://images.unsplash.com/photo-1558089687-e5c91296b964?w=400'),
    ('Wireless Charger', 'Fast wireless charging pad for smartphones', 34.99, 180, 'Accessories', 'https://images.unsplash.com/photo-1591290619762-c588f0e9c0c3?w=400'),
    ('Blue Light Glasses', 'Computer glasses with blue light filtering', 45.99, 90, 'Health', 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=400');

-- Create a view for low stock products
CREATE OR REPLACE VIEW low_stock_products AS
SELECT id, name, stock, category
FROM products
WHERE stock < 50
ORDER BY stock ASC;

-- Grant permissions (if needed for specific roles)
-- GRANT ALL PRIVILEGES ON TABLE products TO admin;
-- GRANT SELECT ON TABLE products TO readonly_user;

-- Display initial data count
SELECT COUNT(*) as total_products FROM products;

