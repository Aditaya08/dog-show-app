# pgAdmin4 Setup Guide

## Setting up pgAdmin4 with Dog Show Management System

### Option 1: Using Docker PostgreSQL (Recommended)

If you're using the Docker PostgreSQL setup:

1. **In pgAdmin4, add a new server:**
   - Right-click "Servers" → "Register" → "Server"
   
2. **General Tab:**
   - Name: `Dog Show DB (Docker)`
   
3. **Connection Tab:**
   - Host name/address: `localhost`
   - Port: `5432`
   - Maintenance database: `postgres`
   - Username: `postgres`
   - Password: `postgres`
   
4. **Click "Save"**

### Option 2: Using Native PostgreSQL

If you installed native PostgreSQL (not Docker):

1. **Find PostgreSQL data directory:**
   ```bash
   sudo systemctl status postgresql
   # Or check: /var/lib/pgsql/data/ (Fedora)
   ```

2. **In pgAdmin4, add server:**
   - Host: `localhost`
   - Port: `5432`
   - Username: `postgres`
   - Password: (your PostgreSQL password)

3. **Create database manually:**
   ```sql
   CREATE DATABASE dogshow_db;
   ```

### Creating the Database Schema

**If using Docker:**
```bash
cd /home/aditaya/dog-show-app
docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
```

**If using pgAdmin4 GUI:**
1. Right-click on `dogshow_db` → "Query Tool"
2. Open `database/schema.sql` in a text editor
3. Copy and paste the contents into Query Tool
4. Click "Execute" (F5)

### Verifying Connection

**Test from command line:**
```bash
# Docker PostgreSQL
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db -c "\dt"

# Native PostgreSQL
psql -U postgres -d dogshow_db -c "\dt"
```

**Test from pgAdmin4:**
1. Expand `dogshow_db` → `Schemas` → `public` → `Tables`
2. You should see: `users`, `shows`, `dogs`, `registrations`, `awards`, `audit_logs`

## Troubleshooting Connection Issues

### "Connection refused" or "Could not connect to server"

**Possible causes:**
1. PostgreSQL is not running
2. Wrong port number
3. Firewall blocking connection
4. pgAdmin4 connecting to wrong PostgreSQL instance

**Solutions:**

1. **Check which PostgreSQL is running:**
   ```bash
   # Check Docker
   docker ps | grep postgres
   
   # Check native PostgreSQL
   sudo systemctl status postgresql
   ```

2. **If Docker PostgreSQL is running:**
   - Use: `localhost:5432`
   - Username: `postgres`
   - Password: `postgres`
   
3. **If native PostgreSQL is running:**
   - Use: `localhost:5432`
   - Username: `postgres` (or your user)
   - Password: (your PostgreSQL password)

4. **Check port:**
   ```bash
   sudo netstat -tlnp | grep 5432
   # or
   sudo ss -tlnp | grep 5432
   ```

### "FATAL: database does not exist"

**Solution:**
```bash
# If using Docker:
docker exec -it dogshow-postgres psql -U postgres -c "CREATE DATABASE dogshow_db;"

# If using native PostgreSQL:
createdb dogshow_db
# or
sudo -u postgres createdb dogshow_db
```

### "FATAL: password authentication failed"

**Solution:**
- Docker PostgreSQL: Password is `postgres`
- Native PostgreSQL: Use your PostgreSQL user password
- If forgot password, reset it:
  ```bash
  sudo -u postgres psql
  ALTER USER postgres PASSWORD 'newpassword';
  ```

## Choosing Between Docker and Native PostgreSQL

### Use Docker PostgreSQL if:
- ✅ You want isolation
- ✅ Easy setup (already running)
- ✅ Easy cleanup
- ✅ Development environment

### Use Native PostgreSQL if:
- ✅ You prefer system-wide installation
- ✅ You need it for other projects
- ✅ Production-like setup
- ✅ Better performance for heavy workloads

## Current Setup Check

```bash
# Check what's running
echo "=== Docker PostgreSQL ==="
docker ps | grep postgres || echo "Docker PostgreSQL not running"

echo "=== Native PostgreSQL ==="
sudo systemctl status postgresql 2>/dev/null || echo "Native PostgreSQL not installed/running"

echo "=== Port 5432 ==="
sudo netstat -tlnp | grep 5432 || echo "Nothing listening on port 5432"
```

## Recommendation

Since you have **Docker PostgreSQL already running**:
1. **Use Docker PostgreSQL** with pgAdmin4:
   - Host: `localhost`
   - Port: `5432`
   - User: `postgres`
   - Password: `postgres`
   
2. **Make sure the database exists:**
   ```bash
   docker exec -it dogshow-postgres psql -U postgres -c "CREATE DATABASE dogshow_db;"
   ```

3. **Run the schema:**
   ```bash
   docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
   ```

4. **Verify in pgAdmin4:**
   - Connect to the server
   - Expand `dogshow_db`
   - Check if tables exist


