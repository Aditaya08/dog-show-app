# Quick Setup Guide

## Step-by-Step Setup Instructions

### 1. Install Dependencies

From the project root directory (`/home/aditaya/dog-show-app`):

```bash
# Install root dependencies (if needed)
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
cd ..
```

### 2. Set Up PostgreSQL Database

**Option A: Using psql command line**
```bash
# Connect to PostgreSQL as superuser
sudo -u postgres psql

# Create database
CREATE DATABASE dogshow_db;

# Exit psql
\q
```

**Option B: Using createdb command**
```bash
createdb dogshow_db
# Or with specific user:
createdb -U postgres dogshow_db
```

### 3. Configure Environment Variables

```bash
# Copy the example environment file
cp server/.env.example server/.env

# Edit the .env file with your database credentials
nano server/.env
# or
vim server/.env
```

Update these values in `server/.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dogshow_db
DB_USER=postgres          # Change if different
DB_PASSWORD=your_password # Change to your PostgreSQL password
JWT_SECRET=your-super-secret-jwt-key-change-this
CORS_ORIGIN=http://localhost:5173
```

### 4. Create Database Schema

```bash
# Run the schema SQL file
psql -U postgres -d dogshow_db -f database/schema.sql

# Or if using different user:
psql -U your_user -d dogshow_db -f database/schema.sql
```

### 5. Seed the Database (Optional - Creates Sample Data)

```bash
# First, build the server
cd server
npm run build
cd ..

# Run the seed script
# Note: The seed script needs to be compiled first
cd server
node -r ts-node/register ../database/seed.ts
```

**Alternative:** If ts-node doesn't work, compile and run:
```bash
cd server
npm run build
# Then manually run the compiled seed file or use a migration tool
```

### 6. Start the Application

**Option 1: Run Both Separately (Recommended for Development)**

**Terminal 1 - Start Backend:**
```bash
cd /home/aditaya/dog-show-app/server
npm run dev
```
Backend will run on: http://localhost:5000

**Terminal 2 - Start Frontend:**
```bash
cd /home/aditaya/dog-show-app/client
npm run dev
```
Frontend will run on: http://localhost:5173

**Option 2: Run from Root (Using concurrently)**
```bash
cd /home/aditaya/dog-show-app
npm run dev
```

### 7. Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/health

## Default Login Credentials

After seeding:
- **Super Admin:** `admin@dogshow.com` / `Admin@123`
- **Admin:** `admin1@dogshow.com` / `Admin@123`
- **User:** `user1@dogshow.com` / `User@123`

## Project Structure Overview

```
/home/aditaya/dog-show-app/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (Login, Dashboard, etc.)
│   │   ├── context/        # React Context (AuthContext)
│   │   ├── services/       # API service functions
│   │   └── App.tsx         # Main app component
│   ├── package.json
│   └── vite.config.ts
│
├── server/                 # Node.js backend application
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # Database models
│   │   ├── routes/          # API routes
│   │   ├── middleware/     # Auth, validation middleware
│   │   ├── config/         # Configuration (database, breeds)
│   │   └── index.ts        # Server entry point
│   ├── .env                # Environment variables (CREATE THIS!)
│   └── package.json
│
├── database/
│   ├── schema.sql          # Database schema
│   ├── breeds.json         # Breed database
│   └── seed.ts             # Seed data script
│
└── README.md               # Full documentation
```

## Troubleshooting

### Database Connection Error
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify credentials in `server/.env`
- Test connection: `psql -U postgres -d dogshow_db`

### Port Already in Use
- Change PORT in `server/.env`
- Or kill process: `lsof -ti:5000 | xargs kill`

### TypeScript Errors
- Make sure all dependencies are installed: `cd server && npm install`
- Check Node.js version: `node --version` (should be v18+)

### Module Not Found
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`

## Next Steps

1. ✅ Set up database and run schema
2. ✅ Configure environment variables
3. ✅ Install dependencies
4. ✅ Start backend server
5. ✅ Start frontend server
6. ✅ Login and explore the application!
