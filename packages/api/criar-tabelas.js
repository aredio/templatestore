// Script para criar as tabelas no banco de dados
// Execute com: node criar-tabelas.js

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

console.log('🚀 Iniciando criação das tabelas...\n');

// Ler o arquivo SQL
const sqlFile = path.join(__dirname, 'db', 'init_pt_BR.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

// Executar o SQL
pool.query(sql, (err, result) => {
  if (err) {
    console.error('❌ Erro ao criar tabelas:');
    console.error(err.message);
    console.error('\nDetalhes:', err);
  } else {
    console.log('✅ Tabelas criadas com sucesso!');
    console.log('\n📊 Estrutura criada:');
    console.log('  - Tabela: usuarios');
    console.log('  - Tabela: produtos');
    console.log('  - Tabela: pedidos');
    console.log('  - Tabela: itens_pedido');
    console.log('\n📝 Dados de exemplo inseridos');
    console.log('  - 3 usuários');
    console.log('  - 8 produtos');
    console.log('  - 3 pedidos');
    console.log('  - 7 itens de pedido');
    console.log('\n🎉 Banco de dados pronto para uso!');
  }
  pool.end();
});
