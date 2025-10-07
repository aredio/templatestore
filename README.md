# 🛒 E-commerce Full Stack - Sistema Completo

Uma aplicação de e-commerce completa e moderna construída com TypeScript, Next.js 14, Express e PostgreSQL. Sistema pronto para produção com autenticação JWT, carrinho de compras, dashboard administrativo e gerenciamento de pedidos.

## ⭐ Funcionalidades Principais

✅ **Catálogo de Produtos** - Listagem com paginação, filtros e busca  
✅ **Carrinho de Compras** - Gerenciamento completo com persistência  
✅ **Autenticação JWT** - Login/Registro seguro com cookies HttpOnly  
✅ **Dashboard Admin** - CRUD de produtos e gerenciamento de pedidos  
✅ **Sistema de Pedidos** - Rastreamento e atualização de status  
✅ **Roles de Usuário** - Controle de acesso (user/admin)  
✅ **Design Responsivo** - Interface moderna com Tailwind CSS  
✅ **API RESTful** - Endpoints completos e documentados

## 🏗️ Project Structure

```
ecommerce-monorepo/
├── packages/
│   ├── api/                 # Backend API (Express + TypeScript)
│   │   ├── src/
│   │   │   └── index.ts    # Express server entry point
│   │   ├── db/
│   │   │   └── init.sql    # PostgreSQL schema
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── nodemon.json
│   └── client/             # Frontend (Next.js + TypeScript)
│       ├── src/
│       │   └── app/        # Next.js app directory
│       ├── package.json
│       ├── tsconfig.json
│       ├── next.config.js
│       └── tailwind.config.ts
├── package.json            # Root workspace configuration
└── README.md
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **Yarn** (recommended) or npm
- **PostgreSQL** (v12 or higher)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ecommerce-monorepo
```

### 2. Install Dependencies

```bash
yarn install
```

This will install dependencies for all packages in the monorepo.

### 3. Set Up PostgreSQL Database

#### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create the database
CREATE DATABASE ecommerce;

# Exit psql
\q
```

#### Configure Environment Variables

Create a `.env` file in the `packages/api` directory:

```bash
cd packages/api
cp .env.example .env
```

Edit the `.env` file with your PostgreSQL credentials:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=ecommerce
DB_PASSWORD=yourpassword
DB_PORT=5432

PORT=3001
NODE_ENV=development

# JWT Configuration
JWT_SECRET=sua_chave_secreta_super_segura_mude_em_producao
```

#### Run Database Migrations

```bash
# From the api directory
yarn migrate

# Or from the root directory
yarn api migrate
```

This will create all tables, indexes, and sample data.

### 4. Start Development Servers

#### Option 1: Start Both Services Together

```bash
# From the root directory
yarn dev
```

This will start both the frontend and backend concurrently.

#### Option 2: Start Services Separately

```bash
# Terminal 1 - Start the backend API
yarn api dev

# Terminal 2 - Start the frontend
yarn client dev
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/api/health

## 📦 Available Scripts

### Root Level

- `yarn dev` - Start both frontend and backend in development mode
- `yarn build` - Build both packages for production
- `yarn client <command>` - Run a command in the client package
- `yarn api <command>` - Run a command in the api package

### API Package

- `yarn dev` - Start the API server with hot reload
- `yarn build` - Compile TypeScript to JavaScript
- `yarn start` - Start the production server
- `yarn migrate` - Run database migrations

### Client Package

- `yarn dev` - Start Next.js development server
- `yarn build` - Build for production
- `yarn start` - Start production server
- `yarn lint` - Run ESLint

## 🗄️ Database Schema

The application uses PostgreSQL with the following tables:

### Users Table
- `id` (SERIAL PRIMARY KEY)
- `username` (VARCHAR, UNIQUE)
- `email` (VARCHAR, UNIQUE)
- `password_hash` (VARCHAR)
- `created_at` (TIMESTAMP)

### Products Table
- `id` (SERIAL PRIMARY KEY)
- `name` (VARCHAR)
- `description` (TEXT)
- `price` (DECIMAL)
- `image_url` (VARCHAR)
- `stock_quantity` (INTEGER)
- `created_at` (TIMESTAMP)

### Orders Table
- `id` (SERIAL PRIMARY KEY)
- `user_id` (INTEGER, FOREIGN KEY → users.id)
- `total_amount` (DECIMAL)
- `status` (VARCHAR: 'pending', 'processing', 'shipped', 'delivered', 'cancelled')
- `created_at` (TIMESTAMP)

### Order Items Table
- `id` (SERIAL PRIMARY KEY)
- `order_id` (INTEGER, FOREIGN KEY → orders.id)
- `product_id` (INTEGER, FOREIGN KEY → products.id)
- `quantity` (INTEGER)
- `price_per_unit` (DECIMAL)
- `created_at` (TIMESTAMP)

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type-safe JavaScript
- **PostgreSQL** - Relational database
- **pg** - PostgreSQL client
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cookie-parser** - Cookie management
- **nodemon** - Development hot reload

### Frontend
- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **Zustand** - State management
- **Next Image** - Optimized images

### Development Tools
- **Yarn Workspaces** - Monorepo management
- **ESLint** - Code linting
- **Concurrently** - Run multiple commands

## 🔧 Configuration Files

### TypeScript Configuration
- `packages/api/tsconfig.json` - Backend TypeScript config
- `packages/client/tsconfig.json` - Frontend TypeScript config

### Development Tools
- `packages/api/nodemon.json` - Nodemon configuration for hot reload
- `packages/client/next.config.js` - Next.js configuration
- `packages/client/tailwind.config.ts` - Tailwind CSS configuration

## 📝 API Endpoints

### Health Check
- `GET /api/health` - Check API status
- `GET /api/db-test` - Test database connection

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/perfil` - Update user profile

### Products
- `GET /api/produtos` - Get all products (paginated, filtered, sorted)
- `GET /api/produtos/:id` - Get product by ID
- `GET /api/produtos/categorias/listar` - Get all categories

### Shopping Cart
- `GET /api/carrinho` - Get user cart
- `POST /api/carrinho` - Add product to cart
- `PUT /api/carrinho/itens/:itemId` - Update item quantity
- `DELETE /api/carrinho/itens/:itemId` - Remove item from cart
- `DELETE /api/carrinho` - Clear cart

### Admin - Products (Protected)
- `GET /api/admin/produtos` - List all products
- `GET /api/admin/produtos/:id` - Get product details
- `POST /api/admin/produtos` - Create new product
- `PUT /api/admin/produtos/:id` - Update product
- `DELETE /api/admin/produtos/:id` - Delete product
- `PATCH /api/admin/produtos/:id/toggle-ativo` - Toggle product status

### Admin - Orders (Protected)
- `GET /api/admin/pedidos` - List all orders
- `GET /api/admin/pedidos/:id` - Get order details
- `PATCH /api/admin/pedidos/:id/status` - Update order status
- `GET /api/admin/pedidos/estatisticas/resumo` - Get statistics
- `DELETE /api/admin/pedidos/:id` - Delete order

## 🧪 Testing

### Database Connection Test

```bash
curl http://localhost:3001/api/db-test
```

Expected response:
```json
{
  "status": "success",
  "database_time": "2024-01-01T12:00:00.000Z"
}
```

## 🚧 Development Workflow

1. **Make changes** to the code
2. **Hot reload** automatically updates the application
3. **Test** your changes in the browser
4. **Commit** your changes with meaningful messages

## 🎯 Funcionalidades Implementadas

- [x] **Autenticação JWT** - Login/Registro com cookies HttpOnly
- [x] **CRUD de Produtos** - Gerenciamento completo via admin
- [x] **Carrinho de Compras** - Adicionar, remover, atualizar quantidades
- [x] **Gerenciamento de Pedidos** - Visualização e atualização de status
- [x] **Dashboard Admin** - Interface completa para administradores
- [x] **Busca e Filtros** - Por categoria, preço, nome
- [x] **Perfil de Usuário** - Atualização de dados
- [x] **Sistema de Roles** - Controle de acesso user/admin
- [x] **Paginação** - Em produtos e pedidos
- [x] **Design Responsivo** - Mobile-first com Tailwind CSS

## 📚 Próximas Funcionalidades

- [ ] Integração de pagamento (Stripe, PayPal)
- [ ] Upload de imagens para produtos
- [ ] Notificações por email
- [ ] Recuperação de senha
- [ ] Avaliações de produtos
- [ ] Wishlist
- [ ] Cupons de desconto
- [ ] Relatórios e analytics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 💬 Support

For support, email support@ecommerce.com or open an issue in the repository.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Express.js community
- PostgreSQL contributors
- Tailwind CSS team

---

**Happy Coding! 🎉**
