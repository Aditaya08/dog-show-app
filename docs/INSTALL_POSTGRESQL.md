# Installing PostgreSQL on Fedora

## Quick Installation

### Step 1: Install PostgreSQL

```bash
# Update system
sudo dnf update -y

# Install PostgreSQL server and client
sudo dnf install postgresql postgresql-server -y

# Initialize PostgreSQL database
sudo postgresql-setup --initdb

# Start PostgreSQL service
sudo systemctl start postgresql

# Enable PostgreSQL to start on boot (optional)
sudo systemctl enable postgresql
```

### Step 2: Verify Installation

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Check PostgreSQL version
psql --version

# Should show something like: psql (PostgreSQL) 15.x or similar
```

### Step 3: Set Up PostgreSQL User and Database

```bash
# Switch to postgres user
sudo -i -u postgres

# Enter PostgreSQL prompt
psql

# Create a database for the application
CREATE DATABASE dogshow_db;

# Create a user (optional - you can use postgres user)
CREATE USER dogshow_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE dogshow_db TO dogshow_user;

# Or just use the default postgres user (easier for development)
# Exit psql
\q

# Exit postgres user
exit
```

### Step 4: Test Connection

```bash
# Test connection as postgres user
sudo -u postgres psql -d dogshow_db

# Or if you created a new user:
psql -U dogshow_user -d dogshow_db -h localhost

# You should see: dogshow_db=#
# Type \q to exit
```

### Step 5: Create Application Database

```bash
# Using default postgres user (easiest)
sudo -u postgres createdb dogshow_db

# Or using psql
sudo -u postgres psql -c "CREATE DATABASE dogshow_db;"
```

## Alternative: Using Docker (If you prefer)

If you have Docker installed:

```bash
# Run PostgreSQL in Docker
docker run --name postgres-dogshow \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=dogshow_db \
  -p 5432:5432 \
  -d postgres:15

# Test connection
docker exec -it postgres-dogshow psql -U postgres -d dogshow_db
```

## Troubleshooting

### PostgreSQL service won't start

```bash
# Check logs
sudo journalctl -u postgresql -n 50

# Check if data directory exists
sudo ls -la /var/lib/pgsql/data/

# If directory is missing or corrupted, reinitialize
sudo postgresql-setup --initdb
sudo systemctl start postgresql
```

### Permission denied errors

```bash
# Make sure you're using sudo for postgres commands
sudo -u postgres psql

# Or add your user to postgres group
sudo usermod -aG postgres $USER
# Then logout and login again
```

### Connection refused

```bash
# Check if PostgreSQL is listening
sudo netstat -tlnp | grep 5432

# Check PostgreSQL config
sudo cat /var/lib/pgsql/data/pg_hba.conf

# Make sure it allows local connections:
# host    all             all             127.0.0.1/32            md5
# local   all             all                                     peer
```

## Next Steps After Installation

1. **Configure the .env file:**
   ```bash
   cd /home/aditaya/dog-show-app/server
   cp .env.example .env
   nano .env
   ```

   Update these values:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=dogshow_db
   DB_USER=postgres
   DB_PASSWORD=postgres  # Or your password if you set one
   ```

2. **Run the database schema:**
   ```bash
   sudo -u postgres psql -d dogshow_db -f /home/aditaya/dog-show-app/database/schema.sql
   ```

3. **Continue with the application setup** as described in SETUP.md or QUICKSTART.md
