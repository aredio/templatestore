# Setup Guide

This guide will walk you through setting up the e-commerce application from scratch.

## Prerequisites Checklist

- [ ] Node.js v18+ installed
- [ ] Yarn installed (or npm)
- [ ] PostgreSQL installed and running
- [ ] Git installed (optional)

## Step-by-Step Setup

### Step 1: Install Node.js

Download and install Node.js from [nodejs.org](https://nodejs.org/)

Verify installation:
```bash
node --version
npm --version
```

### Step 2: Install Yarn (Optional but Recommended)

```bash
npm install -g yarn
```

Verify installation:
```bash
yarn --version
```

### Step 3: Install PostgreSQL

#### Windows
1. Download PostgreSQL from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run the installer
3. Remember the password you set for the `postgres` user
4. Default port is `5432`

#### macOS
```bash
brew install postgresql
brew services start postgresql
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### Step 4: Clone and Install Dependencies

```bash
# Navigate to the project directory
cd ecommerce-monorepo

# Install all dependencies
yarn install
```

This will install dependencies for:
- Root workspace
- API package
- Client package

### Step 5: Set Up PostgreSQL Database

#### Create Database

Open PostgreSQL command line:

**Windows:**
```bash
# Open Command Prompt or PowerShell
psql -U postgres
```

**macOS/Linux:**
```bash
psql -U postgres
```

Create the database:
```sql
CREATE DATABASE ecommerce;
\q
```

#### Configure API Environment Variables

1. Navigate to the API package:
```bash
cd packages/api
```

2. Copy the example environment file:
```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS/Linux
cp .env.example .env
```

3. Edit `.env` file with your PostgreSQL credentials:
```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=ecommerce
DB_PASSWORD=your_actual_password_here
DB_PORT=5432

PORT=3001
NODE_ENV=development
```

### Step 6: Run Database Migrations

From the API directory:
```bash
yarn migrate
```

Or from the root directory:
```bash
yarn api migrate
```

You should see output indicating tables were created successfully.

### Step 7: Verify Database Setup

Connect to PostgreSQL and check tables:
```bash
psql -U postgres -d ecommerce
```

List tables:
```sql
\dt
```

You should see:
- users
- products
- orders
- order_items

Check sample data:
```sql
SELECT * FROM products;
\q
```

### Step 8: Start the Application

#### Option A: Start Both Services Together

From the root directory:
```bash
yarn dev
```

#### Option B: Start Services Separately

**Terminal 1 - Backend API:**
```bash
yarn api dev
```

**Terminal 2 - Frontend Client:**
```bash
yarn client dev
```

### Step 9: Verify Everything Works

1. **Frontend**: Open http://localhost:3000
   - You should see the homepage

2. **Backend API**: Open http://localhost:3001/api/health
   - You should see: `{"status":"ok",...}`

3. **Database Connection**: Open http://localhost:3001/api/db-test
   - You should see: `{"status":"success",...}`

## Troubleshooting

### Port Already in Use

If port 3000 or 3001 is already in use:

**Find and kill the process:**

Windows:
```bash
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

macOS/Linux:
```bash
lsof -ti:3000 | xargs kill -9
```

**Or change the port:**

Edit `.env` in `packages/api`:
```env
PORT=3002
```

### PostgreSQL Connection Failed

1. **Check if PostgreSQL is running:**

Windows:
```bash
# Check service status
Get-Service postgresql*
```

macOS:
```bash
brew services list
```

Linux:
```bash
sudo systemctl status postgresql
```

2. **Verify credentials:**
   - Check username and password in `.env`
   - Try connecting manually: `psql -U postgres -d ecommerce`

3. **Check PostgreSQL is listening:**
   - Default port is 5432
   - Check `postgresql.conf` for `listen_addresses`

### TypeScript Compilation Errors

If you see TypeScript errors:

1. **Clean and reinstall:**
```bash
# Remove node_modules
rm -rf node_modules packages/*/node_modules

# Remove lock files
rm yarn.lock

# Reinstall
yarn install
```

2. **Rebuild TypeScript:**
```bash
yarn api build
```

### Yarn Workspace Issues

If workspace commands don't work:

1. Make sure you're in the root directory
2. Verify `package.json` has workspaces configured
3. Try: `yarn workspaces info`

## Common Commands Reference

### Root Level
```bash
yarn dev              # Start both services
yarn build            # Build both packages
yarn api <command>    # Run command in API package
yarn client <command> # Run command in client package
```

### API Package
```bash
cd packages/api
yarn dev              # Start API server
yarn build            # Compile TypeScript
yarn start            # Start production server
yarn migrate          # Run database migrations
```

### Client Package
```bash
cd packages/client
yarn dev              # Start Next.js dev server
yarn build            # Build for production
yarn start            # Start production server
yarn lint             # Run ESLint
```

## Next Steps

After successful setup:

1. ✅ Explore the codebase
2. ✅ Read the main README.md
3. ✅ Check out the database schema in `packages/api/db/init.sql`
4. ✅ Start building features!

## Getting Help

If you encounter issues:

1. Check this troubleshooting guide
2. Review error messages carefully
3. Check the logs in the terminal
4. Verify all prerequisites are installed
5. Make sure PostgreSQL is running
6. Verify environment variables are correct

## Success Checklist

- [ ] Node.js and Yarn installed
- [ ] PostgreSQL installed and running
- [ ] Database created (`ecommerce`)
- [ ] Dependencies installed (`yarn install`)
- [ ] Environment variables configured (`.env`)
- [ ] Database migrations run (`yarn migrate`)
- [ ] Backend API running (http://localhost:3001)
- [ ] Frontend running (http://localhost:3000)
- [ ] Health check passes
- [ ] Database connection test passes

**Congratulations! Your e-commerce application is ready for development! 🎉**
