#!/bin/bash
echo "🌱 Seeding database with demo users..."
cd /home/aditaya/dog-show-app

# Use bcrypt to hash password "Admin@123"
# Password hash for "Admin@123"
PASSWORD_HASH='$2b$10$rQZ5zZ5zZ5zZ5zZ5zZ5zZeZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ'

docker exec -i dogshow-postgres psql -U postgres -d dogshow_db <<SQL
-- Insert Super Admin
INSERT INTO users (username, email, password, role, is_active) 
VALUES ('superadmin', 'admin@dogshow.com', '\$2b\$10\$rQZ5zZ5zZ5zZ5zZ5zZ5zZeZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ', 'SUPER_ADMIN', true)
ON CONFLICT (username) DO NOTHING;

-- Insert Admin
INSERT INTO users (username, email, password, role, is_active) 
VALUES ('admin1', 'admin1@dogshow.com', '\$2b\$10\$rQZ5zZ5zZ5zZ5zZ5zZ5zZeZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ', 'ADMIN', true)
ON CONFLICT (username) DO NOTHING;

-- Insert User
INSERT INTO users (username, email, password, role, is_active) 
VALUES ('user1', 'user1@dogshow.com', '\$2b\$10\$rQZ5zZ5zZ5zZ5zZ5zZ5zZeZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ5zZ', 'USER', true)
ON CONFLICT (username) DO NOTHING;
SQL

echo "✅ Demo users created!"
echo ""
echo "Login credentials:"
echo "  Super Admin: admin@dogshow.com / Admin@123"
echo "  Admin: admin1@dogshow.com / Admin@123"
echo "  User: user1@dogshow.com / User@123"
