# 🔌 Connecting pgAdmin4 to Dog Show Database

## Quick Connection Settings

Since you have **Docker PostgreSQL running**, use these settings in pgAdmin4:

### pgAdmin4 Connection Details:

1. **Open pgAdmin4**

2. **Add New Server:**
   - Right-click "Servers" → "Register" → "Server"

3. **General Tab:**
   - **Name:** `Dog Show DB`

4. **Connection Tab:**
   - **Host name/address:** `localhost`
   - **Port:** `5432`
   - **Maintenance database:** `postgres`
   - **Username:** `postgres`
   - **Password:** `postgres`
   - ☑️ **Save password** (optional)

5. **Click "Save"**

6. **Test Connection:**
   - If it connects successfully, you'll see the server in the left panel

## Verifying the Setup

### Check if Database Exists:

1. **Expand the server:** `Dog Show DB`
2. **Expand:** `Databases`
3. **Look for:** `dogshow_db`

If `dogshow_db` doesn't exist or is empty:

### Create and Setup Database:

**Option 1: Using Command Line (Recommended)**
```bash
cd /home/aditaya/dog-show-app

# Database already exists, just run schema
docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
```

**Option 2: Using pgAdmin4**
1. Right-click `Databases` → `Create` → `Database`
2. **Name:** `dogshow_db`
3. Click "Save"
4. Right-click `dogshow_db` → `Query Tool`
5. Open `database/schema.sql` in a text editor
6. Copy all SQL and paste into Query Tool
7. Click "Execute" (F5)

### Verify Tables Were Created:

In pgAdmin4:
1. Expand `dogshow_db` → `Schemas` → `public` → `Tables`
2. You should see these tables:
   - ✅ `users`
   - ✅ `shows`
   - ✅ `dogs`
   - ✅ `registrations`
   - ✅ `awards`
   - ✅ `audit_logs`

## Common Issues

### "Could not connect to server"

**Possible causes:**
- Docker container is not running
- Wrong connection settings

**Solution:**
```bash
# Check if Docker PostgreSQL is running
docker ps | grep postgres

# If not running, start it:
cd /home/aditaya/dog-show-app
docker-compose up -d
```

### "FATAL: password authentication failed"

**Solution:**
- Use password: `postgres`
- Make sure you're connecting to Docker PostgreSQL, not native

### "FATAL: database 'dogshow_db' does not exist"

**Solution:**
```bash
# Create database
docker exec -it dogshow-postgres psql -U postgres -c "CREATE DATABASE dogshow_db;"

# Run schema
docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
```

### Port 5432 Already in Use

**If you have both native PostgreSQL and Docker running:**

**Option 1: Stop native PostgreSQL**
```bash
sudo systemctl stop postgresql
sudo systemctl disable postgresql
```

**Option 2: Change Docker PostgreSQL port**
```bash
# Edit docker-compose.yml
# Change: "5432:5432" to "5433:5432"
# Then connect pgAdmin4 to port 5433
```

**Option 3: Use different ports**
- Native PostgreSQL: `localhost:5432`
- Docker PostgreSQL: `localhost:5433`

## Current Status Check

Run this to verify everything:
```bash
cd /home/aditaya/dog-show-app

echo "=== Docker PostgreSQL Status ==="
docker ps | grep postgres

echo "=== Database Exists? ==="
docker exec -it dogshow-postgres psql -U postgres -l | grep dogshow_db

echo "=== Tables Created? ==="
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db -c "\dt"
```

## Next Steps After Connecting

1. ✅ **pgAdmin4 is connected**
2. ✅ **Verify `dogshow_db` exists**
3. ✅ **Run schema to create tables** (if not done)
4. ✅ **Test connection from application**

Then start your application:
```bash
# Terminal 1 - Backend
cd server && npm run dev

# Terminal 2 - Frontend
cd client && npm run dev
```

## Application Connection Test

After starting the backend, test if it can connect:
```bash
# Check backend logs - should show:
# "Server is running on port 5000"

# Test API
curl http://localhost:5000/health
```

If you see database connection errors, check:
1. `.env` file has correct settings
2. PostgreSQL is accessible
3. Database and tables exist


