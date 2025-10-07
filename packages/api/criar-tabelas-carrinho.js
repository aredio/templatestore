// Script para criar as tabelas do carrinho no banco de dados
// Execute com: node criar-tabelas-carrinho.js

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

console.log('🚀 Iniciando criação das tabelas do carrinho...\n');

// Ler o arquivo SQL
const sqlFile = path.join(__dirname, 'db', 'criar_carrinho.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

// Executar o SQL
pool.query(sql, (err, result) => {
  if (err) {
    console.error('❌ Erro ao criar tabelas:');
    console.error(err.message);
    console.error('\nDetalhes:', err);
  } else {
    console.log('✅ Tabelas do carrinho criadas com sucesso!');
    console.log('\n📊 Estrutura criada:');
    console.log('  - Tabela: carrinhos');
    console.log('  - Tabela: itens_carrinho');
    console.log('  - View: resumo_carrinho');
    console.log('  - Função: limpar_carrinhos_antigos()');
    console.log('\n🎉 Sistema de carrinho pronto para uso!');
  }
  pool.end();
});
