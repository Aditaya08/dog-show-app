# 🚀 Quick Start - One Liners

## Complete Setup (Run Once)

```bash
cd /home/aditaya/dog-show-app && ./START_ALL.sh
```

This will:
- ✅ Start PostgreSQL
- ✅ Create .env file
- ✅ Create database tables

## Start Backend Server

```bash
cd /home/aditaya/dog-show-app/server && npm run dev
```

## Start Frontend Server

```bash
cd /home/aditaya/dog-show-app/client && npm run dev
```

## Setup Database (If Needed)

```bash
cd /home/aditaya/dog-show-app && docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
```

## All-In-One Commands

### Complete Setup & Start Backend:
```bash
cd /home/aditaya/dog-show-app && ./START_ALL.sh && cd server && npm run dev
```

### Just Start PostgreSQL:
```bash
cd /home/aditaya/dog-show-app && docker-compose up -d
```

### Create Database Schema:
```bash
cd /home/aditaya/dog-show-app && docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
```

### Check Everything Status:
```bash
echo "PostgreSQL: $(docker ps | grep postgres > /dev/null && echo '✅ Running' || echo '❌ Not running')" && echo "Backend: $(lsof -i :5000 > /dev/null 2>&1 && echo '✅ Running' || echo '❌ Not running')" && echo "Frontend: $(lsof -i :5173 > /dev/null 2>&1 && echo '✅ Running' || echo '❌ Not running')"
```


