#!/bin/bash

# Script to start PostgreSQL using Docker
echo "🐕 Starting PostgreSQL with Docker..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if container already exists
if docker ps -a | grep -q dogshow-postgres; then
    echo "📦 Container exists. Starting it..."
    docker start dogshow-postgres
else
    echo "📦 Creating new PostgreSQL container..."
    docker-compose up -d
fi

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Check if PostgreSQL is ready
until docker exec dogshow-postgres pg_isready -U postgres > /dev/null 2>&1; do
    echo "   Still waiting..."
    sleep 2
done

echo "✅ PostgreSQL is ready!"
echo ""
echo "Connection details:"
echo "  Host: localhost"
echo "  Port: 5432"
echo "  Database: dogshow_db"
echo "  User: postgres"
echo "  Password: postgres"
echo ""
echo "To stop PostgreSQL: docker stop dogshow-postgres"
echo "To view logs: docker logs dogshow-postgres"
