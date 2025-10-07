# E-commerce API

Backend API for the e-commerce application built with Express, TypeScript, and PostgreSQL.

## 🚀 Quick Start

### Install Dependencies

```bash
yarn install
```

### Configure Environment

Create a `.env` file:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=ecommerce
DB_PASSWORD=yourpassword
DB_PORT=5432

PORT=3001
NODE_ENV=development
```

### Run Database Migrations

```bash
yarn migrate
```

### Start Development Server

```bash
yarn dev
```

The API will be available at http://localhost:3001

## 📁 Project Structure

```
api/
├── src/
│   └── index.ts          # Express server entry point
├── db/
│   └── init.sql          # Database schema
├── dist/                 # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── nodemon.json
└── .env                  # Environment variables (not in git)
```

## 🔌 API Endpoints

### Health Check
- **GET** `/api/health` - Check API status

### Database Test
- **GET** `/api/db-test` - Test database connection

## 🗄️ Database

The API uses PostgreSQL with connection pooling via the `pg` library.

### Connection Configuration

The database connection is configured in `src/index.ts` using environment variables:

```typescript
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
});
```

## 🛠️ Development

### Hot Reload

The API uses `nodemon` and `ts-node` for hot reloading during development. Any changes to `.ts` files will automatically restart the server.

### TypeScript Compilation

```bash
# Compile TypeScript to JavaScript
yarn build

# Run compiled JavaScript
yarn start
```

## 📝 Scripts

- `yarn dev` - Start development server with hot reload
- `yarn build` - Compile TypeScript to JavaScript
- `yarn start` - Start production server
- `yarn migrate` - Run database migrations

## 🔐 Security Considerations

- Never commit `.env` files
- Use environment variables for sensitive data
- Implement authentication and authorization
- Validate and sanitize user inputs
- Use prepared statements for SQL queries

## 📚 Future Enhancements

- [ ] Authentication middleware
- [ ] API rate limiting
- [ ] Request validation
- [ ] Error handling middleware
- [ ] Logging system
- [ ] API documentation (Swagger)
- [ ] Unit and integration tests
