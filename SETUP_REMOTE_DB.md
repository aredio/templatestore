# Setup Remote PostgreSQL Database (192.168.31.162)

## 🎯 Quick Setup Guide

Your PostgreSQL server is at: **192.168.31.162**

### Step 1: Access Your PostgreSQL Server

You mentioned the URL `http://192.168.31.162/` - this suggests you might have:
- **pgAdmin** web interface
- **phpPgAdmin** 
- **Adminer**
- Or another database management tool

### Step 2: Create the Database

#### Option A: Using Web Interface

1. **Open your browser** and go to: http://192.168.31.162/
2. **Log in** with your PostgreSQL credentials
3. **Create Database**:
   - Look for "Create Database" or "New Database" button
   - Database name: `ecommerce`
   - Owner: `postgres`
   - Encoding: `UTF8`
   - Click "Create" or "Save"

4. **Run the Schema**:
   - Select the `ecommerce` database
   - Find "SQL Query" or "Execute SQL" option
   - Copy and paste the contents of: `packages/api/db/init.sql`
   - Click "Execute" or "Run"

#### Option B: Using pgAdmin Desktop

1. **Open pgAdmin**
2. **Add Server**:
   - Right-click "Servers" → "Create" → "Server"
   - Name: `Remote PostgreSQL`
   - Connection tab:
     - Host: `192.168.31.162`
     - Port: `5432`
     - Username: `postgres`
     - Password: [your password]
3. **Create Database**:
   - Right-click "Databases" → "Create" → "Database"
   - Name: `ecommerce`
4. **Run Schema**:
   - Right-click `ecommerce` → "Query Tool"
   - Open file: `packages/api/db/init.sql`
   - Execute (F5)

#### Option C: Using Command Line (if psql is available)

```bash
# If you have psql in your PATH
psql -h 192.168.31.162 -U postgres -c "CREATE DATABASE ecommerce;"
psql -h 192.168.31.162 -U postgres -d ecommerce -f packages/api/db/init.sql
```

### Step 3: Configure Your Application

Create the `.env` file with your remote database settings:

```bash
# Navigate to API directory
cd packages/api

# Copy the example file (PowerShell)
Copy-Item .env.example .env
```

Edit `packages/api/.env` with your actual password:

```env
# Database Configuration
# Remote PostgreSQL Server
DB_USER=postgres
DB_HOST=192.168.31.162
DB_NAME=ecommerce
DB_PASSWORD=PUT_YOUR_ACTUAL_PASSWORD_HERE
DB_PORT=5432

# Server Configuration
PORT=3001
NODE_ENV=development
```

### Step 4: Test the Connection

```bash
# From the api directory
node test-connection.js
```

You should see:
```
✅ Connection successful!
Database Info:
Version: PostgreSQL 14.x...
Current Database: postgres
Current User: postgres
```

### Step 5: Start Development

```bash
# Go back to root directory
cd ../..

# Start both frontend and backend
yarn dev
```

## 🔍 Verification Checklist

After setup, verify everything works:

- [ ] Database `ecommerce` created on 192.168.31.162
- [ ] Tables created (users, products, orders, order_items)
- [ ] Sample data inserted
- [ ] `.env` file created with correct credentials
- [ ] Connection test passes: `node test-connection.js`
- [ ] API health check works: http://localhost:3001/api/health
- [ ] Database test works: http://localhost:3001/api/db-test
- [ ] Frontend loads: http://localhost:3000

## 📋 SQL Files Reference

1. **Create Database Only**: `packages/api/db/create_database.sql`
   ```sql
   CREATE DATABASE ecommerce;
   ```

2. **Create Schema & Tables**: `packages/api/db/init.sql`
   - Creates all tables
   - Sets up relationships
   - Inserts sample data
   - Creates views and triggers

## 🛠️ Troubleshooting

### Can't Connect to 192.168.31.162

**Test network connectivity:**
```powershell
# Test if server is reachable
ping 192.168.31.162

# Test if PostgreSQL port is open
Test-NetConnection -ComputerName 192.168.31.162 -Port 5432
```

**Common issues:**
1. **Firewall blocking port 5432**
   - Check Windows Firewall
   - Check server firewall
   
2. **PostgreSQL not listening on network**
   - Check `postgresql.conf`: `listen_addresses = '*'`
   
3. **Authentication not configured**
   - Check `pg_hba.conf` for your IP address

### Connection Test Fails

If `node test-connection.js` fails:

1. **Check .env file exists**:
   ```bash
   ls packages/api/.env
   ```

2. **Verify credentials**:
   - Username correct?
   - Password correct?
   - Database exists?

3. **Try connecting to default database first**:
   Edit `.env` temporarily:
   ```env
   DB_NAME=postgres
   ```
   Then run test again.

### Web Interface Not Loading

If http://192.168.31.162/ doesn't load:

1. **Check if it's a different port**:
   - Try: http://192.168.31.162:5050 (pgAdmin)
   - Try: http://192.168.31.162:8080
   - Try: http://192.168.31.162:80

2. **Check if HTTPS is required**:
   - Try: https://192.168.31.162/

3. **Ask your database administrator** for the correct URL

## 🔐 Security Notes

- Never commit `.env` file to git (already in .gitignore)
- Use strong passwords for production
- Consider using SSL/TLS for remote connections
- Restrict access in `pg_hba.conf` to specific IPs

## 📞 Need Help?

If you're stuck, provide me with:
1. What tool you're using to access PostgreSQL
2. Any error messages you see
3. Result of: `Test-NetConnection -ComputerName 192.168.31.162 -Port 5432`

## 🎉 Success!

Once everything is working, you should see:

**Terminal output:**
```
🚀 Server running on http://localhost:3001
📊 Health check: http://localhost:3001/api/health
Database connected successfully
```

**Browser:**
- Frontend: http://localhost:3000 (E-commerce homepage)
- API: http://localhost:3001/api/health (Returns `{"status":"ok"}`)
- DB Test: http://localhost:3001/api/db-test (Returns database time)

---

**Ready to proceed?** Let me know if you need help with any step!
