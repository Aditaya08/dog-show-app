# 🐕 Dog Show Management System

A comprehensive web application for managing dog shows, registrations, awards, and reports.

## 🚀 Quick Start

**New to the project?** Start here: [docs/QUICK_SETUP_WITH_DOCKER.md](docs/QUICK_SETUP_WITH_DOCKER.md)

### Prerequisites
- Node.js (v18+)
- PostgreSQL (or Docker)
- npm or yarn

### Quick Setup (5 minutes)

1. **Start PostgreSQL (Docker)**
   ```bash
   ./scripts/START_POSTGRES_DOCKER.sh
   ```

2. **Install Dependencies**
   ```bash
   cd server && npm install && cd ..
   cd client && npm install && cd ..
   ```

3. **Configure Environment**
   ```bash
   cd server
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Create Database Schema**
   ```bash
   docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
   ```

5. **Start Application**
   ```bash
   # Terminal 1 - Backend
   cd server && npm run dev
   
   # Terminal 2 - Frontend
   cd client && npm run dev
   ```

6. **Access Application**
   - Frontend: http://localhost:5173
   - Backend: http://localhost:5000
   - Login: `admin@dogshow.com` / `Admin@123`

## 📁 Project Structure

```
dog-show-app/
├── client/              # React frontend application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React Context (Auth)
│   │   ├── services/    # API service functions
│   │   └── App.tsx      # Main app component
│   └── package.json
│
├── server/              # Node.js backend application
│   ├── src/
│   │   ├── controllers/ # Route controllers
│   │   ├── models/      # Database models
│   │   ├── routes/      # API routes
│   │   ├── middleware/  # Auth, validation
│   │   ├── config/      # Configuration
│   │   └── index.ts     # Server entry point
│   ├── .env             # Environment variables (create this!)
│   └── package.json
│
├── database/
│   ├── schema.sql       # Database schema
│   ├── breeds.json      # Breed database (100+ breeds)
│   └── seed.ts          # Seed data script
│
├── docs/                 # 📚 Documentation
│   ├── QUICK_SETUP_WITH_DOCKER.md  # ⭐ Start here!
│   ├── QUICKSTART.md               # Quick reference
│   ├── SETUP.md                    # Detailed setup
│   └── INSTALL_POSTGRESQL.md       # PostgreSQL installation
│
├── scripts/             # 🛠️ Helper scripts
│   └── START_POSTGRES_DOCKER.sh    # Start PostgreSQL
│
├── docker-compose.yml   # Docker configuration
└── README.md            # This file
```

## 📚 Documentation

All documentation is organized in the `docs/` folder:

- **[Quick Setup with Docker](docs/QUICK_SETUP_WITH_DOCKER.md)** ⭐ - **Start here!**
- [Quick Start Guide](docs/QUICKSTART.md) - Quick reference
- [Detailed Setup Guide](docs/SETUP.md) - Comprehensive setup instructions
- [PostgreSQL Installation](docs/INSTALL_POSTGRESQL.md) - Native PostgreSQL setup

## 🛠️ Available Scripts

### Root Level
```bash
npm run dev          # Run both client and server
npm run install:all  # Install all dependencies
```

### Server
```bash
cd server
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:seed      # Seed database with sample data
```

### Client
```bash
cd client
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🗄️ Database Setup

### Using Docker (Recommended)

```bash
# Start PostgreSQL
./scripts/START_POSTGRES_DOCKER.sh

# Or using docker-compose
docker-compose up -d

# Run schema
docker exec -i dogshow-postgres psql -U postgres -d dogshow_db < database/schema.sql
```

### Using Native PostgreSQL

See [docs/INSTALL_POSTGRESQL.md](docs/INSTALL_POSTGRESQL.md) for installation instructions.

## 🔑 Default Login Credentials

After seeding the database:
- **Super Admin:** `admin@dogshow.com` / `Admin@123`
- **Admin:** `admin1@dogshow.com` / `Admin@123`
- **User:** `user1@dogshow.com` / `User@123`

## 🎯 Features

- ✅ JWT Authentication with role-based access (SUPER_ADMIN, ADMIN, USER)
- ✅ Show Management (Create, Edit, Manage with filters)
- ✅ Dog Registration with auto-classification:
  - Breed Group assignment (FCI Groups 1-10)
  - Age Class assignment (A-H based on DOB)
  - Sequential Exhibit Numbers per show
- ✅ Awards Management (BOB, RBOB, CC, RCC, BOS, GROUP, BIS, RBIS)
- ✅ Comprehensive Reports:
  - Show Entry Reports
  - Breed/Class/Group Distribution
  - Awards Summary
  - Judges Book
- ✅ User Management (Super Admin only)
- ✅ 100+ Breed Database mapped to FCI Groups

## 🔧 Tech Stack

**Frontend:**
- React 18 + TypeScript
- Tailwind CSS
- React Router
- Axios
- React Context API

**Backend:**
- Node.js + Express
- TypeScript
- PostgreSQL
- JWT Authentication
- Bcrypt

## 📖 API Documentation

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register
- `GET /api/auth/me` - Get current user

### Shows
- `GET /api/shows` - Get all shows (with filters)
- `GET /api/shows/:id` - Get show by ID
- `POST /api/shows` - Create show (Admin+)
- `PUT /api/shows/:id` - Update show (Admin+)
- `DELETE /api/shows/:id` - Delete show (Admin+)

### Dogs
- `GET /api/dogs` - Get all dogs (with filters)
- `GET /api/dogs/breeds` - Get all breeds
- `POST /api/dogs` - Register dog

### Registrations
- `POST /api/registrations` - Create registration (auto-assigns group, class, exhibit number)
- `GET /api/registrations/show/:showId` - Get registrations by show

### Awards
- `POST /api/awards` - Create award (Admin+)
- `GET /api/awards/show/:showId` - Get awards by show

### Reports
- `GET /api/reports/show/:showId/entries` - Show entry report
- `GET /api/reports/breed-distribution` - Breed distribution
- `GET /api/reports/awards-summary` - Awards summary

See [docs/SETUP.md](docs/SETUP.md) for complete API documentation.

## 🐛 Troubleshooting

**Database connection error?**
- Check PostgreSQL is running: `docker ps | grep dogshow-postgres`
- Verify `.env` file has correct credentials

**Port already in use?**
- Backend: `lsof -ti:5000 | xargs kill`
- Frontend: `lsof -ti:5173 | xargs kill`

**Module not found?**
- Reinstall: `rm -rf node_modules && npm install`

**TypeScript errors?**
- Make sure dependencies are installed: `cd server && npm install`

## 📝 License

ISC

## 🤝 Support

For issues or questions, please check the documentation in the `docs/` folder or open an issue.

---

**Need help?** Check the [docs/](docs/) folder for detailed guides!