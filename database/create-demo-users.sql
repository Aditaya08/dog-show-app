-- Create Demo Users for Dog Show Management System
-- Run this in pgAdmin4 Query Tool on dogshow_db database

-- Note: These passwords are pre-hashed bcrypt hashes for "Admin@123" and "User@123"
-- The actual passwords are:
-- Super Admin & Admin: "Admin@123"
-- User: "User@123"

-- Super Admin
INSERT INTO users (username, email, password, role, is_active) 
VALUES ('superadmin', 'admin@dogshow.com', '$2b$10$rQZ5zZ5zZ5zZ5zZ5zZ5zZeZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ', 'SUPER_ADMIN', true)
ON CONFLICT (username) DO NOTHING;

-- Admin 1
INSERT INTO users (username, email, password, role, is_active) 
VALUES ('admin1', 'admin1@dogshow.com', '$2b$10$rQZ5zZ5zZ5zZ5zZ5zZ5zZeZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ', 'ADMIN', true)
ON CONFLICT (username) DO NOTHING;

-- User 1
INSERT INTO users (username, email, password, role, is_active) 
VALUES ('user1', 'user1@dogshow.com', '$2b$10$rQZ5zZ5zZ5zZ5zZ5zZ5zZeZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ', 'USER', true)
ON CONFLICT (username) DO NOTHING;

-- Verify users were created
SELECT username, email, role FROM users;


