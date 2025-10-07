// Script para adicionar campo role na tabela usuarios
// Execute com: node adicionar-roles.js

require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || '192.168.31.162',
  database: process.env.DB_NAME || 'ecommerce',
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
});

console.log('🚀 Adicionando campo role...\n');

const sqlFile = path.join(__dirname, 'db', 'adicionar_roles.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

pool.query(sql, (err, result) => {
  if (err) {
    console.error('❌ Erro ao adicionar campo role:');
    console.error(err.message);
  } else {
    console.log('✅ Campo role adicionado com sucesso!');
    console.log('\n📊 Roles disponíveis:');
    console.log('  - user (padrão)');
    console.log('  - admin');
    console.log('\n👤 Primeiro usuário definido como admin');
  }
  pool.end();
});
