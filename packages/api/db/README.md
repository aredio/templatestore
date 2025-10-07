# Database Documentation

This directory contains the PostgreSQL database schema and related documentation.

## Files

- `init.sql` - Database initialization script with schema and sample data

## Database Schema

### Entity Relationship Diagram

```
┌─────────────┐
│    users    │
├─────────────┤
│ id (PK)     │
│ username    │
│ email       │
│ password_   │
│   hash      │
│ created_at  │
└──────┬──────┘
       │
       │ 1:N
       │
┌──────▼──────┐
│   orders    │
├─────────────┤
│ id (PK)     │
│ user_id(FK) │
│ total_      │
│   amount    │
│ status      │
│ created_at  │
└──────┬──────┘
       │
       │ 1:N
       │
┌──────▼──────────┐      N:1  ┌─────────────┐
│  order_items    │◄──────────┤  products   │
├─────────────────┤           ├─────────────┤
│ id (PK)         │           │ id (PK)     │
│ order_id (FK)   │           │ name        │
│ product_id (FK) │           │ description │
│ quantity        │           │ price       │
│ price_per_unit  │           │ image_url   │
│ created_at      │           │ stock_      │
└─────────────────┘           │   quantity  │
                              │ created_at  │
                              └─────────────┘
```

## Table Details

### users

Stores user account information.

**Columns:**
- `id` - Auto-incrementing primary key
- `username` - Unique username (3+ characters)
- `email` - Unique email address (validated format)
- `password_hash` - Hashed password (never store plain text!)
- `created_at` - Account creation timestamp

**Constraints:**
- Username must be at least 3 characters
- Email must be valid format
- Username and email must be unique

**Indexes:**
- `idx_users_email` - Fast email lookups
- `idx_users_username` - Fast username lookups

### products

Stores product catalog information.

**Columns:**
- `id` - Auto-incrementing primary key
- `name` - Product name
- `description` - Detailed product description
- `price` - Product price (2 decimal places)
- `image_url` - URL to product image
- `stock_quantity` - Available inventory
- `created_at` - Product creation timestamp

**Constraints:**
- Price must be >= 0
- Stock quantity must be >= 0

**Indexes:**
- `idx_products_name` - Fast product name searches
- `idx_products_price` - Fast price-based queries

### orders

Stores order information.

**Columns:**
- `id` - Auto-incrementing primary key
- `user_id` - Foreign key to users table
- `total_amount` - Total order amount (2 decimal places)
- `status` - Order status (enum)
- `created_at` - Order creation timestamp

**Status Values:**
- `pending` - Order placed, awaiting processing
- `processing` - Order being prepared
- `shipped` - Order shipped to customer
- `delivered` - Order delivered successfully
- `cancelled` - Order cancelled

**Constraints:**
- Total amount must be >= 0
- Status must be one of the valid values
- User must exist (foreign key)

**Indexes:**
- `idx_orders_user_id` - Fast user order lookups
- `idx_orders_status` - Fast status-based queries
- `idx_orders_created_at` - Fast date-based queries

**Relationships:**
- Belongs to one user
- Has many order items
- Cascades on user deletion

### order_items

Stores individual items within an order.

**Columns:**
- `id` - Auto-incrementing primary key
- `order_id` - Foreign key to orders table
- `product_id` - Foreign key to products table
- `quantity` - Number of items ordered
- `price_per_unit` - Price at time of order (2 decimal places)
- `created_at` - Item creation timestamp

**Constraints:**
- Quantity must be > 0
- Price per unit must be >= 0
- Order must exist (foreign key)
- Product must exist (foreign key)

**Indexes:**
- `idx_order_items_order_id` - Fast order item lookups
- `idx_order_items_product_id` - Fast product sales queries

**Relationships:**
- Belongs to one order
- References one product
- Cascades on order deletion
- Restricts product deletion if referenced

## Database Views

### order_details

Provides a comprehensive view of orders with user information.

**Columns:**
- `order_id` - Order ID
- `user_id` - User ID
- `username` - User's username
- `email` - User's email
- `total_amount` - Order total
- `status` - Order status
- `order_date` - Order creation date
- `item_count` - Number of items in order

**Usage:**
```sql
SELECT * FROM order_details WHERE user_id = 1;
```

### product_inventory

Shows product inventory status and sales statistics.

**Columns:**
- `id` - Product ID
- `name` - Product name
- `price` - Product price
- `stock_quantity` - Current stock
- `stock_status` - Status text ('Out of Stock', 'Low Stock', 'In Stock')
- `total_sold` - Total quantity sold

**Usage:**
```sql
SELECT * FROM product_inventory WHERE stock_status = 'Low Stock';
```

## Triggers

### trg_update_stock_on_order

Automatically updates product stock when an order item is created.

**Trigger Event:** AFTER INSERT on order_items
**Action:** Decreases product stock_quantity by the ordered quantity

**Example:**
```sql
-- When this is inserted:
INSERT INTO order_items (order_id, product_id, quantity, price_per_unit)
VALUES (1, 5, 2, 29.99);

-- The trigger automatically executes:
UPDATE products SET stock_quantity = stock_quantity - 2 WHERE id = 5;
```

## Sample Data

The `init.sql` script includes sample data for testing:

- **3 users** - john_doe, jane_smith, bob_wilson
- **5 products** - Various tech products with different prices
- **3 orders** - Orders in different statuses
- **6 order items** - Items distributed across orders

## Running Migrations

### Initial Setup

```bash
# From the api directory
yarn migrate

# Or from root directory
yarn api migrate
```

### Manual Execution

```bash
psql -U postgres -d ecommerce -f packages/api/db/init.sql
```

### Reset Database

To completely reset the database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Drop and recreate database
DROP DATABASE ecommerce;
CREATE DATABASE ecommerce;
\q

# Run migrations again
yarn api migrate
```

## Common Queries

### Get all orders for a user

```sql
SELECT o.*, u.username, u.email
FROM orders o
JOIN users u ON o.user_id = u.id
WHERE u.id = 1;
```

### Get order details with items

```sql
SELECT 
    o.id AS order_id,
    o.total_amount,
    o.status,
    oi.quantity,
    p.name AS product_name,
    oi.price_per_unit
FROM orders o
JOIN order_items oi ON o.id = oi.order_id
JOIN products p ON oi.product_id = p.id
WHERE o.id = 1;
```

### Get products with low stock

```sql
SELECT * FROM products
WHERE stock_quantity < 10
ORDER BY stock_quantity ASC;
```

### Get top selling products

```sql
SELECT 
    p.id,
    p.name,
    SUM(oi.quantity) AS total_sold,
    SUM(oi.quantity * oi.price_per_unit) AS total_revenue
FROM products p
JOIN order_items oi ON p.id = oi.product_id
GROUP BY p.id, p.name
ORDER BY total_sold DESC
LIMIT 10;
```

### Get user order history

```sql
SELECT 
    o.id,
    o.created_at,
    o.total_amount,
    o.status,
    COUNT(oi.id) AS item_count
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.user_id = 1
GROUP BY o.id
ORDER BY o.created_at DESC;
```

## Best Practices

### Security

1. **Never store plain text passwords** - Always use password hashing (bcrypt, argon2)
2. **Use prepared statements** - Prevent SQL injection
3. **Validate input** - Check data before inserting
4. **Use transactions** - For operations that modify multiple tables

### Performance

1. **Use indexes** - Already created for common queries
2. **Limit result sets** - Use LIMIT and OFFSET for pagination
3. **Use connection pooling** - Already configured in the API
4. **Analyze queries** - Use EXPLAIN to optimize slow queries

### Data Integrity

1. **Use foreign keys** - Maintain referential integrity
2. **Use constraints** - Enforce business rules at database level
3. **Use transactions** - Ensure atomic operations
4. **Regular backups** - Protect against data loss

## Backup and Restore

### Backup Database

```bash
# Backup entire database
pg_dump -U postgres ecommerce > backup.sql

# Backup with compression
pg_dump -U postgres ecommerce | gzip > backup.sql.gz
```

### Restore Database

```bash
# Restore from backup
psql -U postgres ecommerce < backup.sql

# Restore from compressed backup
gunzip -c backup.sql.gz | psql -U postgres ecommerce
```

## Maintenance

### Vacuum Database

```sql
-- Reclaim storage and update statistics
VACUUM ANALYZE;
```

### Check Database Size

```sql
SELECT pg_size_pretty(pg_database_size('ecommerce'));
```

### Check Table Sizes

```sql
SELECT 
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Future Enhancements

- [ ] Add product categories table
- [ ] Add product reviews and ratings
- [ ] Add user addresses table
- [ ] Add payment transactions table
- [ ] Add shipping information table
- [ ] Add product images table (multiple images per product)
- [ ] Add wishlist functionality
- [ ] Add discount codes/coupons table
- [ ] Add audit logs for important operations
- [ ] Add full-text search indexes
