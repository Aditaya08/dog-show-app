# 🚀 Quick Start Guide

## Current Location
Your project is located at: **`/home/aditaya/dog-show-app`**

## Fast Track Setup (5 Steps)

### Step 1: Install Dependencies

```bash
cd /home/aditaya/dog-show-app

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
cd ..
```

### Step 2: Set Up PostgreSQL Database

```bash
# Create database (adjust user if needed)
createdb dogshow_db

# Or using psql:
psql -U postgres -c "CREATE DATABASE dogshow_db;"
```

### Step 3: Configure Environment

```bash
# Copy environment template
cp server/.env.example server/.env

# Edit with your PostgreSQL password
nano server/.env
```

**Important:** Update `DB_PASSWORD` in `server/.env` with your PostgreSQL password.

### Step 4: Create Database Schema

```bash
# Run schema
psql -U postgres -d dogshow_db -f database/schema.sql
```

### Step 5: Start the Application

**Open TWO terminal windows:**

**Terminal 1 - Backend:**
```bash
cd /home/aditaya/dog-show-app/server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd /home/aditaya/dog-show-app/client
npm run dev
```

### Step 6: Access Application

1. Open browser: **http://localhost:5173**
2. Click "Admin Login" or "User Login"
3. Use credentials:
   - **Super Admin:** `admin@dogshow.com` / `Admin@123`
   - **User:** `user1@dogshow.com` / `User@123`

## Important Files & Locations

| File/Folder | Location | Purpose |
|------------|---------|---------|
| **Server Code** | `/home/aditaya/dog-show-app/server/src/` | Backend API |
| **Client Code** | `/home/aditaya/dog-show-app/client/src/` | Frontend React app |
| **Database Schema** | `/home/aditaya/dog-show-app/database/schema.sql` | DB structure |
| **Environment Config** | `/home/aditaya/dog-show-app/server/.env` | **CREATE THIS!** |
| **Package Files** | `server/package.json`, `client/package.json` | Dependencies |

## Common Commands

```bash
# From project root:
cd /home/aditaya/dog-show-app

# Start backend (development)
cd server && npm run dev

# Start frontend (development)
cd client && npm run dev

# Build backend for production
cd server && npm run build

# Build frontend for production
cd client && npm run build
```

## If Something Goes Wrong

1. **Database connection error?**
   - Check PostgreSQL is running: `sudo systemctl status postgresql`
   - Verify `.env` file has correct credentials

2. **Module not found?**
   - Reinstall dependencies: `cd server && rm -rf node_modules && npm install`
   - Same for client: `cd client && rm -rf node_modules && npm install`

3. **Port already in use?**
   - Kill process: `lsof -ti:5000 | xargs kill` (backend)
   - Kill process: `lsof -ti:5173 | xargs kill` (frontend)

4. **TypeScript errors?**
   - All fixed! But if you see any: `cd server && npm install`

## File Structure Quick Reference

```
/home/aditaya/dog-show-app/
├── client/          ← Frontend (React) - run "npm run dev" here
├── server/          ← Backend (Node.js) - run "npm run dev" here  
├── database/        ← SQL schema and seeds
├── README.md        ← Full documentation
└── SETUP.md         ← Detailed setup guide
```

## URLs

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/health

---

**Need more details?** Check `SETUP.md` for comprehensive instructions.
