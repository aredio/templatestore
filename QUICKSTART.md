# Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL installed and running
- Yarn installed (or use npm)

## Installation

```bash
# 1. Install dependencies
yarn install

# 2. Set up environment variables
cd packages/api
cp .env.example .env
# Edit .env with your PostgreSQL password
```

## Database Setup

```bash
# 3. Create database
psql -U postgres -c "CREATE DATABASE ecommerce;"

# 4. Run migrations
yarn migrate
```

## Start Development

```bash
# 5. Start both frontend and backend
cd ../..
yarn dev
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

## Verify Setup

Test the API:
```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/db-test
```

## Troubleshooting

### Database Connection Error

1. Check PostgreSQL is running
2. Verify credentials in `packages/api/.env`
3. Ensure database exists: `psql -U postgres -l`

### Port Already in Use

Change port in `packages/api/.env`:
```env
PORT=3002
```

### Module Not Found

Reinstall dependencies:
```bash
rm -rf node_modules packages/*/node_modules
yarn install
```

## Next Steps

- Read the full [README.md](README.md)
- Check out [SETUP.md](SETUP.md) for detailed instructions
- Explore the [database schema](packages/api/db/README.md)

## Common Commands

```bash
# Start both services
yarn dev

# Start API only
yarn api dev

# Start client only
yarn client dev

# Build for production
yarn build

# Run database migrations
yarn api migrate
```

**Happy coding! 🚀**
