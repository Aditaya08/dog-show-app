#!/bin/bash

echo "🐕 Starting Dog Show Management System..."
echo ""

# Check if PostgreSQL is running
if ! docker ps | grep -q dogshow-postgres; then
    echo "❌ PostgreSQL is not running!"
    echo "Starting PostgreSQL..."
    docker-compose up -d
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
fi

echo "✅ PostgreSQL is running"
echo ""

# Check if .env exists
if [ ! -f server/.env ]; then
    echo "⚠️  .env file missing. Creating it..."
    cp server/.env.example server/.env
    echo "✅ Created .env file"
fi

echo ""
echo "📋 To start the application, open TWO terminals:"
echo ""
echo "Terminal 1 - Backend:"
echo "  cd /home/aditaya/dog-show-app/server"
echo "  npm run dev"
echo ""
echo "Terminal 2 - Frontend:"
echo "  cd /home/aditaya/dog-show-app/client"
echo "  npm run dev"
echo ""
echo "Then open: http://localhost:5173"
echo ""
