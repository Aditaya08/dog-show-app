#!/bin/bash

echo "🐕 Starting Dog Show Management System..."
echo ""

# Check if PostgreSQL is running
if ! docker ps | grep -q dogshow-postgres; then
    echo "⚠️  Starting PostgreSQL..."
    cd /home/aditaya/dog-show-app
    docker-compose up -d
    echo "⏳ Waiting for PostgreSQL..."
    sleep 5
fi
echo "✅ PostgreSQL is running"
echo ""

# Check if .env exists
if [ ! -f server/.env ]; then
    echo "⚠️  Creating .env file..."
    cp server/.env.example server/.env
fi
echo "✅ .env file ready"
echo ""

# Check if database schema exists
if ! docker exec dogshow-postgres psql -U postgres -d dogshow_db -c "\dt" 2>/dev/null | grep -q "users"; then
    echo "⚠️  Creating database tables..."
    docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
    echo "✅ Database schema created"
else
    echo "✅ Database tables already exist"
fi
echo ""

echo "🚀 Ready to start servers!"
echo ""
echo "Open TWO terminals and run:"
echo ""
echo "Terminal 1 - Backend:"
echo "  cd /home/aditaya/dog-show-app/server && npm run dev"
echo ""
echo "Terminal 2 - Frontend:"
echo "  cd /home/aditaya/dog-show-app/client && npm run dev"
echo ""
echo "Then open: http://localhost:5173"
echo ""


