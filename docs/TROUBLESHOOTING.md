# 🔧 Troubleshooting Guide

## "Connection Refused" Error

If you see "localhost refused to connect", follow these steps:

### Step 1: Check if Servers are Running

```bash
# Check if backend is running (port 5000)
lsof -i :5000

# Check if frontend is running (port 5173)
lsof -i :5173

# Check all node processes
ps aux | grep node | grep -v grep
```

**If nothing is running, start the servers!**

### Step 2: Start the Application

**Terminal 1 - Start Backend:**
```bash
cd /home/aditaya/dog-show-app/server
npm run dev
```

You should see:
```
Server is running on port 5000
```

**Terminal 2 - Start Frontend:**
```bash
cd /home/aditaya/dog-show-app/client
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

### Step 3: Check PostgreSQL is Running

```bash
# Check Docker PostgreSQL
docker ps | grep postgres

# If not running, start it:
cd /home/aditaya/dog-show-app
./scripts/START_POSTGRES_DOCKER.sh

# Or using docker-compose:
docker-compose up -d
```

### Step 4: Verify Environment Configuration

```bash
cd /home/aditaya/dog-show-app/server

# Check if .env exists
ls -la .env

# If missing, create it:
cp .env.example .env

# Edit with correct database credentials
nano .env
```

### Step 5: Test Backend API

```bash
# Test if backend is responding
curl http://localhost:5000/health

# Should return: {"status":"OK","message":"Dog Show Management API is running"}
```

## Common Issues & Solutions

### Issue 1: "Cannot connect to database"

**Solution:**
```bash
# 1. Check PostgreSQL is running
docker ps | grep postgres

# 2. If not running, start it
docker-compose up -d

# 3. Test connection
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db -c "SELECT version();"

# 4. Check .env file has correct credentials
cat server/.env | grep DB_
```

### Issue 2: "Port already in use"

**Solution:**
```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 5173 (frontend)
lsof -ti:5173 | xargs kill -9

# Or change ports in:
# - server/.env (PORT=5000)
# - client/vite.config.ts (server.port)
```

### Issue 3: "Module not found"

**Solution:**
```bash
# Reinstall dependencies
cd server
rm -rf node_modules package-lock.json
npm install

cd ../client
rm -rf node_modules package-lock.json
npm install
```

### Issue 4: Frontend shows blank page or errors

**Solution:**
```bash
# Check browser console for errors
# Make sure backend is running first:
cd server
npm run dev

# Then start frontend:
cd ../client
npm run dev

# Clear browser cache and reload
```

### Issue 5: "Authentication required" errors

**Solution:**
```bash
# Make sure you're logged in
# Check if backend JWT_SECRET is set in .env
cat server/.env | grep JWT_SECRET

# Restart backend server after changing .env
```

## Quick Diagnostic Commands

```bash
# Check all services status
echo "=== Backend ===" && lsof -i :5000 || echo "Backend not running"
echo "=== Frontend ===" && lsof -i :5173 || echo "Frontend not running"
echo "=== PostgreSQL ===" && docker ps | grep postgres || echo "PostgreSQL not running"

# Check logs
cd server && npm run dev 2>&1 | head -20
cd ../client && npm run dev 2>&1 | head -20
```

## Step-by-Step Restart Guide

If everything is broken, start fresh:

```bash
# 1. Stop everything
pkill -f "node.*dev"
docker stop dogshow-postgres 2>/dev/null

# 2. Start PostgreSQL
cd /home/aditaya/dog-show-app
docker-compose up -d

# 3. Wait a few seconds for PostgreSQL to start
sleep 5

# 4. Verify PostgreSQL
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db -c "SELECT 1;"

# 5. Start Backend (Terminal 1)
cd server
npm run dev

# 6. Start Frontend (Terminal 2)
cd client
npm run dev

# 7. Open browser
# Go to: http://localhost:5173
```

## Still Not Working?

1. **Check logs:**
   ```bash
   # Backend logs
   cd server && npm run dev
   
   # Frontend logs
   cd client && npm run dev
   
   # PostgreSQL logs
   docker logs dogshow-postgres
   ```

2. **Verify database schema exists:**
   ```bash
   docker exec -it dogshow-postgres psql -U postgres -d dogshow_db -c "\dt"
   ```

3. **Recreate database:**
   ```bash
   docker exec -it dogshow-postgres psql -U postgres -c "DROP DATABASE IF EXISTS dogshow_db;"
   docker exec -it dogshow-postgres psql -U postgres -c "CREATE DATABASE dogshow_db;"
   docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
   ```

## Need More Help?

- Check main README: `README.md`
- Check setup guide: `docs/QUICK_SETUP_WITH_DOCKER.md`
- Check detailed setup: `docs/SETUP.md`


