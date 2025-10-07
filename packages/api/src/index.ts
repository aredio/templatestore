import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { Pool } from 'pg';
import { criarRotasProdutos } from './routes/produtos';
import { criarRotasCarrinho } from './routes/carrinho';
import { criarRotasAuth } from './routes/auth';
import { criarRotasAdminProdutos } from './routes/admin-produtos';
import { criarRotasAdminPedidos } from './routes/admin-pedidos';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Database connection pool with Brazilian timezone
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || '192.168.31.162',
  database: process.env.DB_NAME || 'ecommerce',
  password: process.env.DB_PASSWORD || 'yourpassword',
  port: parseInt(process.env.DB_PORT || '5432'),
  // Set timezone to São Paulo (Brazil)
  options: '-c timezone=America/Sao_Paulo',
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to the database:', err.stack);
  } else {
    console.log('Database connected successfully');
    release();
  }
});

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true // Permitir cookies
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'ecommerce-api'
  });
});

// Example endpoint to test database connection
app.get('/api/db-test', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      status: 'success',
      database_time: result.rows[0].now 
    });
  } catch (error) {
    console.error('Database query error:', error);
    res.status(500).json({ 
      status: 'error',
      message: 'Database connection failed' 
    });
  }
});

// API Routes
app.use('/api/auth', criarRotasAuth(pool));
app.use('/api/produtos', criarRotasProdutos(pool));
app.use('/api/carrinho', criarRotasCarrinho(pool));
app.use('/api/admin/produtos', criarRotasAdminProdutos(pool));
app.use('/api/admin/pedidos', criarRotasAdminPedidos(pool));

// API info endpoint
app.get('/api', (req: Request, res: Response) => {
  res.json({
    mensagem: 'API E-commerce Brasil',
    versao: '1.0.0',
    endpoints: {
      saude: '/api/health',
      testeBD: '/api/db-test',
      produtos: '/api/produtos',
      produtoPorId: '/api/produtos/:id',
      categorias: '/api/produtos/categorias/listar',
      carrinho: '/api/carrinho',
      adicionarAoCarrinho: 'POST /api/carrinho',
      atualizarItem: 'PUT /api/carrinho/itens/:itemId',
      removerItem: 'DELETE /api/carrinho/itens/:itemId'
    }
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ 
    status: 'error',
    message: 'Route not found' 
  });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`📊 Health check: http://localhost:${port}/api/health`);
});

// Export pool for use in other modules
export { pool };
