// Test PostgreSQL Connection
// Run this with: node test-connection.js

require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || '192.168.31.162',
  database: process.env.DB_NAME || 'postgres',
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
});

console.log('Testing PostgreSQL connection...');
console.log('Host:', process.env.DB_HOST || '192.168.31.162');
console.log('Database:', process.env.DB_NAME || 'postgres');
console.log('User:', process.env.DB_USER || 'postgres');
console.log('Port:', process.env.DB_PORT || '5432');
console.log('---');

pool.query('SELECT version(), current_database(), current_user', (err, result) => {
  if (err) {
    console.error('❌ Connection failed!');
    console.error('Error:', err.message);
    console.error('\nPossible issues:');
    console.error('1. PostgreSQL server is not running');
    console.error('2. Firewall blocking port 5432');
    console.error('3. Wrong credentials in .env file');
    console.error('4. Database does not exist yet');
    console.error('5. pg_hba.conf not configured to allow remote connections');
  } else {
    console.log('✅ Connection successful!');
    console.log('\nDatabase Info:');
    console.log('Version:', result.rows[0].version);
    console.log('Current Database:', result.rows[0].current_database);
    console.log('Current User:', result.rows[0].current_user);
  }
  pool.end();
});
