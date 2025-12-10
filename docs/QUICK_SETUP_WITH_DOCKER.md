# 🚀 Quick Setup with Docker PostgreSQL

Since you have Docker available, this is the easiest way to set up PostgreSQL!

## Step-by-Step Setup

### Step 1: Start PostgreSQL with Docker

**Option A: Using the script (Easiest)**
```bash
cd /home/aditaya/dog-show-app
./scripts/START_POSTGRES_DOCKER.sh
```

**Option B: Using docker-compose**
```bash
cd /home/aditaya/dog-show-app
docker-compose up -d
```

**Option C: Using docker directly**
```bash
docker run --name dogshow-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=dogshow_db \
  -p 5432:5432 \
  -v postgres_data:/var/lib/postgresql/data \
  -d postgres:15
```

### Step 2: Verify PostgreSQL is Running

```bash
# Check if container is running
docker ps | grep dogshow-postgres

# Test connection
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db -c "SELECT version();"
```

### Step 3: Run Database Schema

```bash
cd /home/aditaya/dog-show-app

# Copy schema to PostgreSQL container and run it
docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
```

Or if you used docker-compose, the schema should be automatically loaded from the volume.

### Step 4: Configure Environment File

```bash
cd /home/aditaya/dog-show-app/server
cp .env.example .env
```

The `.env` file should already have these values (which match Docker setup):
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dogshow_db
DB_USER=postgres
DB_PASSWORD=postgres
```

**Note:** If you're using the docker-compose setup, these values are already correct!

### Step 5: Install Client Dependencies (if not done)

```bash
cd /home/aditaya/dog-show-app/client
npm install
```

### Step 6: Start the Application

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

### Step 7: Seed Database (Optional - Creates Sample Data)

```bash
cd /home/aditaya/dog-show-app/server

# Install ts-node if needed
npm install -g ts-node

# Run seed script
node -r ts-node/register ../database/seed.ts
```

### Step 8: Open Browser

1. Go to: **http://localhost:5173**
2. Click "Admin Login" or "User Login"
3. Use credentials:
   - **Super Admin:** `admin@dogshow.com` / `Admin@123`
   - **User:** `user1@dogshow.com` / `User@123`

## Useful Docker Commands

```bash
# Start PostgreSQL
docker start dogshow-postgres

# Stop PostgreSQL
docker stop dogshow-postgres

# View PostgreSQL logs
docker logs dogshow-postgres

# Access PostgreSQL shell
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db

# Remove container (WARNING: This deletes the database!)
docker stop dogshow-postgres
docker rm dogshow-postgres

# Restart PostgreSQL
docker restart dogshow-postgres
```

## Alternative: Native PostgreSQL Installation

If you prefer to install PostgreSQL natively instead of Docker:

```bash
# Install PostgreSQL
sudo dnf install postgresql postgresql-server -y

# Initialize and start
sudo postgresql-setup --initdb
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database
sudo -u postgres createdb dogshow_db

# Then continue from Step 3 above
```

See `INSTALL_POSTGRESQL.md` for detailed native installation instructions.

## Troubleshooting

### Docker container won't start
```bash
# Check if port 5432 is already in use
sudo lsof -i :5432

# Stop any existing PostgreSQL
sudo systemctl stop postgresql

# Remove old container and recreate
docker stop dogshow-postgres
docker rm dogshow-postgres
docker-compose up -d
```

### Can't connect to database
```bash
# Check if container is running
docker ps | grep dogshow-postgres

# Check PostgreSQL logs
docker logs dogshow-postgres

# Test connection from inside container
docker exec -it dogshow-postgres psql -U postgres -d dogshow_db
```

### Port 5432 already in use
```bash
# Find what's using the port
sudo lsof -i :5432

# Kill the process or change PostgreSQL port in docker-compose.yml
```

## What's Next?

✅ PostgreSQL is running  
✅ Database schema is created  
✅ Environment is configured  
→ **Start the application!** (See Step 6 above)
