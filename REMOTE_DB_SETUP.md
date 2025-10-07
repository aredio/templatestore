# Remote PostgreSQL Database Setup

## Server Information
- **Host**: 192.168.31.162
- **Database Name**: ecommerce
- **Default Port**: 5432

## Setup Instructions

### Option 1: Using pgAdmin (Recommended)

1. **Open pgAdmin** (or access it via http://192.168.31.162 if web-based)

2. **Connect to the PostgreSQL Server**
   - Right-click on "Servers"
   - Select "Create" → "Server"
   - **General Tab**:
     - Name: `Remote PostgreSQL`
   - **Connection Tab**:
     - Host: `192.168.31.162`
     - Port: `5432`
     - Username: `postgres`
     - Password: [Your PostgreSQL password]
   - Click "Save"

3. **Create the Database**
   - Right-click on "Databases"
   - Select "Create" → "Database"
   - Name: `ecommerce`
   - Owner: `postgres`
   - Click "Save"

4. **Run the Schema Script**
   - Expand the "ecommerce" database
   - Right-click on "ecommerce"
   - Select "Query Tool"
   - Open the file: `packages/api/db/init.sql`
   - Click "Execute" (F5)

### Option 2: Using Web Interface

If your PostgreSQL has a web interface at http://192.168.31.162:

1. Navigate to http://192.168.31.162
2. Log in with your PostgreSQL credentials
3. Look for "Create Database" or "SQL Query" option
4. Create database named `ecommerce`
5. Run the contents of `packages/api/db/init.sql`

### Option 3: Using psql Command Line

If you have `psql` installed locally:

```bash
# Create the database
psql -h 192.168.31.162 -U postgres -f packages/api/db/create_database.sql

# Run the schema
psql -h 192.168.31.162 -U postgres -d ecommerce -f packages/api/db/init.sql
```

### Option 4: Using DBeaver or Other Database Tools

1. **Download DBeaver** (if not installed): https://dbeaver.io/download/
2. **Create New Connection**:
   - Database: PostgreSQL
   - Host: `192.168.31.162`
   - Port: `5432`
   - Database: `postgres` (initially)
   - Username: `postgres`
   - Password: [Your password]
3. **Create Database**:
   - Right-click on connection → SQL Editor → New SQL Script
   - Paste: `CREATE DATABASE ecommerce;`
   - Execute (Ctrl+Enter)
4. **Connect to ecommerce database**:
   - Refresh connection
   - Select `ecommerce` database
5. **Run Schema**:
   - Open `packages/api/db/init.sql`
   - Execute the entire script

## After Database Creation

### Update Environment Variables

The `.env` file in `packages/api` has been pre-configured for your remote server:

```env
DB_USER=postgres
DB_HOST=192.168.31.162
DB_NAME=ecommerce
DB_PASSWORD=your_password_here
DB_PORT=5432

PORT=3001
NODE_ENV=development
```

**Important**: Update `DB_PASSWORD` with your actual PostgreSQL password!

### Verify Connection

After setting up the database and updating `.env`:

```bash
# Start the API server
yarn api dev
```

Then check:
- http://localhost:3001/api/health - Should return `{"status":"ok"}`
- http://localhost:3001/api/db-test - Should return database connection success

## Troubleshooting

### Connection Refused

If you can't connect:

1. **Check PostgreSQL is running** on 192.168.31.162
2. **Check firewall** - Port 5432 must be open
3. **Check pg_hba.conf** - Must allow connections from your IP
4. **Check postgresql.conf** - `listen_addresses` should include your network

### Authentication Failed

1. Verify username and password
2. Check `pg_hba.conf` authentication method
3. Try connecting with a different user

### Network Issues

1. Ping the server: `ping 192.168.31.162`
2. Check if port is open: `Test-NetConnection -ComputerName 192.168.31.162 -Port 5432`
3. Verify you're on the same network

## Quick Test Commands

```bash
# Test network connectivity
ping 192.168.31.162

# Test port (PowerShell)
Test-NetConnection -ComputerName 192.168.31.162 -Port 5432

# Test database connection (if psql is available)
psql -h 192.168.31.162 -U postgres -c "SELECT version();"
```

## Files to Use

1. **Create Database**: `packages/api/db/create_database.sql`
2. **Create Schema**: `packages/api/db/init.sql`
3. **Environment Config**: `packages/api/.env.example`

## Next Steps

After database is created:

1. ✅ Database created on 192.168.31.162
2. ✅ Schema and tables created
3. ✅ Sample data inserted
4. ✅ Environment variables configured
5. 🚀 Start development: `yarn dev`

---

**Need Help?** 

If you're having trouble, let me know:
- What tool you're using (pgAdmin, web interface, etc.)
- Any error messages you're seeing
- Your PostgreSQL version
