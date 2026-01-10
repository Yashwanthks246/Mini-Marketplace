-- Mini Marketplace - Complete SQL Schema
-- SQLite Database Schema

-- ============================================
-- 1. USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('buyer', 'seller')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. PRODUCTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    seller_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    category TEXT,
    price REAL NOT NULL,
    description TEXT,
    image_filename TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- 3. MESSAGES TABLE (with Soft Delete)
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    receiver_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted_by_buyer INTEGER DEFAULT 0,
    deleted_by_seller INTEGER DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- INDEXES (Optional - for performance)
-- ============================================

-- Index on products.seller_id for faster seller lookups
CREATE INDEX IF NOT EXISTS idx_products_seller_id ON products(seller_id);

-- Index on messages for faster inbox queries
CREATE INDEX IF NOT EXISTS idx_messages_receiver_id ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_product_id ON messages(product_id);

-- ============================================
-- SAMPLE DATA (Optional - for testing)
-- ============================================

-- Create sample users
INSERT OR IGNORE INTO users (id, username, password, role) VALUES 
(1, 'seller1', '$2b$10$HASHEDPASSWORD', 'seller'),
(2, 'buyer1', '$2b$10$HASHEDPASSWORD', 'buyer');

-- Create sample products
INSERT OR IGNORE INTO products (seller_id, name, category, price, description) VALUES 
(1, 'iPhone 12', 'Electronics', 499.99, 'Used iPhone 12 in good condition'),
(1, 'Mountain Bike', 'Sports', 299.99, 'Trek mountain bike, lightly used');

-- ============================================
-- USEFUL QUERIES
-- ============================================

-- Get all products with seller info
-- SELECT p.*, u.username as seller_username 
-- FROM products p 
-- JOIN users u ON p.seller_id = u.id;

-- Get all messages for a product
-- SELECT m.*, sender.username as sender_name, receiver.username as receiver_name
-- FROM messages m
-- JOIN users sender ON m.sender_id = sender.id
-- JOIN users receiver ON m.receiver_id = receiver.id
-- WHERE m.product_id = 1;

-- Get seller's inbox (not deleted)
-- SELECT * FROM messages 
-- WHERE receiver_id = 1 
-- AND (deleted_by_seller = 0 OR deleted_by_seller IS NULL);

-- Get buyer's conversations
-- SELECT DISTINCT product_id FROM messages 
-- WHERE sender_id = 2 
-- AND (deleted_by_buyer = 0 OR deleted_by_buyer IS NULL);
