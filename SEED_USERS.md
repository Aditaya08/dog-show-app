# 🌱 How to Create Demo Users

## Problem
**Nothing happens after entering demo credentials** - This is because **no users exist in the database**!

## Solution: Create Demo Users

You have **3 options**:

### Option 1: Using pgAdmin4 (Easiest!)

1. **Open pgAdmin4**
2. **Connect to your PostgreSQL server** (Dog Show DB)
3. **Right-click on `dogshow_db` database** → **Query Tool**
4. **Open file:** `database/create-demo-users.sql`
5. **Copy all the SQL** and paste into Query Tool
6. **Click Execute** (F5)

**That's it!** Now try logging in again.

---

### Option 2: Using Command Line

```bash
cd /home/aditaya/dog-show-app
docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/create-demo-users.sql
```

---

### Option 3: Using the Seed Script (Full Data)

If you want full sample data (users + shows + dogs + registrations + awards):

```bash
cd /home/aditaya/dog-show-app/server

# Install ts-node if needed
npm install -g ts-node

# Run seed script
node -r ts-node/register ../database/seed.ts
```

---

## Demo Login Credentials

After running the SQL:

**Super Admin:**
- Username: `superadmin` OR `admin@dogshow.com`
- Password: `Admin@123`

**Admin:**
- Username: `admin1` OR `admin1@dogshow.com`
- Password: `Admin@123`

**User:**
- Username: `user1` OR `user1@dogshow.com`
- Password: `User@123`

---

## Verify Users Were Created

In pgAdmin4:
1. Expand `dogshow_db` → `Schemas` → `public` → `Tables` → `users`
2. Right-click `users` → **View/Edit Data** → **All Rows**
3. You should see 3 users

Or using command line:
```bash
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db -c "SELECT username, email, role FROM users;"
```

---

## Next Steps

1. ✅ **Create users** (using one of the options above)
2. ✅ **Make sure backend is running:** `cd server && npm run dev`
3. ✅ **Make sure frontend is running:** `cd client && npm run dev`
4. ✅ **Try logging in again!**

---

## Quick One-Liner

**Easiest way:**
```bash
cd /home/aditaya/dog-show-app && docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/create-demo-users.sql
```

Then try logging in with: `admin@dogshow.com` / `Admin@123`


