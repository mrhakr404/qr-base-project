-- ============================================
-- RabtaTag Database Schema
-- Database: qrwork
-- Run this in pgAdmin Query Tool (connected to qrwork database)
-- ============================================

-- 1. USERS (Subscribers / Vehicle Owners)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,        -- bcrypt hashed
    status VARCHAR(20) DEFAULT 'active',   -- active / suspended
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. VEHICLES
CREATE TABLE vehicles (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vehicle_number VARCHAR(30) NOT NULL,
    vehicle_type VARCHAR(50),              -- car, bike, etc.
    model VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 3. QR TAGS
CREATE TABLE qr_tags (
    id SERIAL PRIMARY KEY,
    vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
    qr_token VARCHAR(20) UNIQUE NOT NULL,  -- e.g. 9A72XQ8L
    status VARCHAR(20) DEFAULT 'active',   -- active / inactive / expired
    scan_count INTEGER DEFAULT 0,
    last_scan TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 4. SUBSCRIPTIONS
CREATE TABLE subscriptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan VARCHAR(20) NOT NULL,             -- monthly / yearly
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active',   -- active / expired / cancelled
    auto_renew BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 5. PAYMENTS
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    subscription_id INTEGER NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    amount NUMERIC(10,2) NOT NULL,
    method VARCHAR(30),                    -- JazzCash / Easypaisa / Card
    status VARCHAR(20) DEFAULT 'pending',  -- success / failed / pending
    transaction_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- 6. BOT MESSAGES (Scan Contact Logs)
CREATE TABLE bot_messages (
    id SERIAL PRIMARY KEY,
    qr_token VARCHAR(20) NOT NULL,
    sender_type VARCHAR(20) NOT NULL,      -- scanner / owner
    channel VARCHAR(20) NOT NULL,          -- whatsapp / sms
    message TEXT,
    delivery_status VARCHAR(20) DEFAULT 'sent', -- sent / delivered / failed
    created_at TIMESTAMP DEFAULT NOW()
);

-- 7. ADMIN USERS (Super Admin Panel)
CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) DEFAULT 'admin',      -- super_admin / support
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- Helpful Indexes (makes lookups fast)
-- ============================================
CREATE INDEX idx_qr_token ON qr_tags(qr_token);
CREATE INDEX idx_vehicles_user ON vehicles(user_id);s
CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_bot_messages_token ON bot_messages(qr_token);

-- ============================================
-- Done! Check "Tables" under Schemas > public in pgAdmin
-- ============================================
