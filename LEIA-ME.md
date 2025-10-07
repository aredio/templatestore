# E-commerce Monorepo - Documentação em Português

Uma aplicação completa de e-commerce construída com TypeScript, apresentando um frontend Next.js e backend Node.js/Express com banco de dados PostgreSQL.

**🇧🇷 Totalmente configurado para o Brasil:**
- Locale pt-BR em todo o sistema
- Formatação de moeda em Reais (BRL)
- Formatação de datas no padrão brasileiro
- Suporte a CPF, CEP e telefones brasileiros
- Timezone America/Sao_Paulo
- Interface completamente em português

## 🏗️ Estrutura do Projeto

```
ecommerce-monorepo/
├── packages/
│   ├── api/                 # Backend API (Express + TypeScript)
│   │   ├── src/
│   │   │   └── index.ts    # Servidor Express
│   │   ├── db/
│   │   │   ├── init_pt_BR.sql    # Schema PostgreSQL (pt-BR)
│   │   │   └── init.sql          # Schema original (en)
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── nodemon.json
│   └── client/             # Frontend (Next.js + TypeScript)
│       ├── src/
│       │   ├── app/        # Diretório do Next.js App Router
│       │   └── lib/        # Utilitários (formatadores BR)
│       ├── package.json
│       ├── tsconfig.json
│       └── tailwind.config.ts
├── package.json            # Configuração do workspace raiz
└── LEIA-ME.md             # Este arquivo
```

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (v18 ou superior)
- **Yarn** (recomendado) ou npm
- **PostgreSQL** (v12 ou superior)

## 🚀 Começando

### 1. Clonar o Repositório

```bash
git clone <url-do-repositorio>
cd ecommerce-monorepo
```

### 2. Instalar Dependências

```bash
yarn install
```

Isso instalará as dependências para todos os pacotes no monorepo.

### 3. Configurar o Banco de Dados PostgreSQL

#### Criar o Banco de Dados

**Servidor Remoto (192.168.31.162):**

Acesse a interface web do PostgreSQL em: http://192.168.31.162/

1. Faça login com suas credenciais
2. Crie um novo banco de dados chamado `ecommerce`
3. Execute o script: `packages/api/db/init_pt_BR.sql`

**Ou via linha de comando:**

```bash
psql -h 192.168.31.162 -U postgres -c "CREATE DATABASE ecommerce WITH ENCODING 'UTF8' LC_COLLATE = 'pt_BR.UTF-8' LC_CTYPE = 'pt_BR.UTF-8';"
psql -h 192.168.31.162 -U postgres -d ecommerce -f packages/api/db/init_pt_BR.sql
```

#### Configurar Variáveis de Ambiente

Navegue até o diretório da API e crie o arquivo `.env`:

```bash
cd packages/api
Copy-Item .env.example .env
```

Edite o arquivo `.env` com suas credenciais do PostgreSQL:

```env
DB_USER=postgres
DB_HOST=192.168.31.162
DB_NAME=ecommerce
DB_PASSWORD=sua_senha_aqui
DB_PORT=5432

PORT=3001
NODE_ENV=development
```

### 4. Iniciar os Servidores de Desenvolvimento

#### Opção 1: Iniciar Ambos os Serviços Juntos

```bash
# Do diretório raiz
yarn dev
```

#### Opção 2: Iniciar os Serviços Separadamente

```bash
# Terminal 1 - Iniciar o backend API
yarn api dev

# Terminal 2 - Iniciar o frontend
yarn client dev
```

### 5. Acessar a Aplicação

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Verificação de Saúde**: http://localhost:3001/api/health

## 📦 Scripts Disponíveis

### Nível Raiz

- `yarn dev` - Iniciar frontend e backend em modo de desenvolvimento
- `yarn build` - Compilar ambos os pacotes para produção
- `yarn client <comando>` - Executar um comando no pacote client
- `yarn api <comando>` - Executar um comando no pacote api

### Pacote API

- `yarn dev` - Iniciar o servidor API com hot reload
- `yarn build` - Compilar TypeScript para JavaScript
- `yarn start` - Iniciar o servidor de produção
- `yarn migrate` - Executar migrações do banco de dados

### Pacote Client

- `yarn dev` - Iniciar servidor de desenvolvimento Next.js
- `yarn build` - Compilar para produção
- `yarn start` - Iniciar servidor de produção
- `yarn lint` - Executar ESLint

## 🗄️ Schema do Banco de Dados

A aplicação usa PostgreSQL com as seguintes tabelas (em português):

### Tabela usuarios
- `id` (SERIAL PRIMARY KEY)
- `nome_usuario` (VARCHAR, UNIQUE)
- `email` (VARCHAR, UNIQUE)
- `senha_hash` (VARCHAR)
- `nome_completo` (VARCHAR)
- `telefone` (VARCHAR)
- `cpf` (VARCHAR, UNIQUE) - Formato: XXX.XXX.XXX-XX
- `data_criacao` (TIMESTAMP)
- `data_atualizacao` (TIMESTAMP)

### Tabela produtos
- `id` (SERIAL PRIMARY KEY)
- `nome` (VARCHAR)
- `descricao` (TEXT)
- `preco` (DECIMAL) - Em Reais (BRL)
- `url_imagem` (VARCHAR)
- `quantidade_estoque` (INTEGER)
- `categoria` (VARCHAR)
- `ativo` (BOOLEAN)
- `data_criacao` (TIMESTAMP)
- `data_atualizacao` (TIMESTAMP)

### Tabela pedidos
- `id` (SERIAL PRIMARY KEY)
- `usuario_id` (INTEGER, FK → usuarios.id)
- `valor_total` (DECIMAL) - Em Reais (BRL)
- `status` (VARCHAR: 'pendente', 'processando', 'enviado', 'entregue', 'cancelado')
- `endereco_entrega` (TEXT)
- `cep` (VARCHAR) - Formato: XXXXX-XXX
- `cidade` (VARCHAR)
- `estado` (VARCHAR) - Sigla do estado (UF)
- `observacoes` (TEXT)
- `data_criacao` (TIMESTAMP)
- `data_atualizacao` (TIMESTAMP)

### Tabela itens_pedido
- `id` (SERIAL PRIMARY KEY)
- `pedido_id` (INTEGER, FK → pedidos.id)
- `produto_id` (INTEGER, FK → produtos.id)
- `quantidade` (INTEGER)
- `preco_unitario` (DECIMAL)
- `data_criacao` (TIMESTAMP)

## 🛠️ Stack Tecnológica

### Backend
- **Node.js** - Ambiente de execução
- **Express** - Framework web
- **TypeScript** - JavaScript com tipagem
- **PostgreSQL** - Banco de dados relacional
- **pg** - Cliente PostgreSQL
- **nodemon** - Hot reload em desenvolvimento

### Frontend
- **Next.js 14** - Framework React com App Router
- **React 18** - Biblioteca UI
- **TypeScript** - JavaScript com tipagem
- **Tailwind CSS** - Framework CSS utilitário

### Ferramentas de Desenvolvimento
- **Yarn Workspaces** - Gerenciamento de monorepo
- **ESLint** - Linting de código
- **Concurrently** - Executar múltiplos comandos

## 🇧🇷 Recursos Brasileiros

### Formatação de Moeda
```typescript
import { formatarMoeda } from '@/lib/formatters'

formatarMoeda(1299.90) // "R$ 1.299,90"
```

### Formatação de Data
```typescript
import { formatarData } from '@/lib/formatters'

formatarData(new Date()) // "06/10/2025"
formatarData(new Date(), true) // "06/10/2025 22:54"
```

### Formatação e Validação de CPF
```typescript
import { formatarCPF, validarCPF } from '@/lib/formatters'

formatarCPF('12345678900') // "123.456.789-00"
validarCPF('123.456.789-00') // true ou false
```

### Formatação de CEP
```typescript
import { formatarCEP } from '@/lib/formatters'

formatarCEP('01234567') // "01234-567"
```

### Formatação de Telefone
```typescript
import { formatarTelefone } from '@/lib/formatters'

formatarTelefone('11999999999') // "(11) 99999-9999"
formatarTelefone('1133334444') // "(11) 3333-4444"
```

## 📝 Endpoints da API

### Verificação de Saúde
- `GET /api/health` - Verificar status da API

### Teste de Banco de Dados
- `GET /api/db-test` - Testar conexão com o banco de dados

### Endpoints Futuros (A serem implementados)
- `POST /api/auth/registrar` - Registro de usuário
- `POST /api/auth/login` - Login de usuário
- `GET /api/produtos` - Listar todos os produtos
- `GET /api/produtos/:id` - Obter produto por ID
- `POST /api/pedidos` - Criar novo pedido
- `GET /api/pedidos/:id` - Obter detalhes do pedido

## 🧪 Testando

### Teste de Conexão com o Banco de Dados

```bash
# Do diretório api
node test-connection.js
```

Resposta esperada:
```
✅ Conexão bem-sucedida!
Informações do Banco de Dados:
Version: PostgreSQL 14.x...
Current Database: ecommerce
Current User: postgres
```

## 🚧 Fluxo de Desenvolvimento

1. **Fazer alterações** no código
2. **Hot reload** atualiza automaticamente a aplicação
3. **Testar** suas alterações no navegador
4. **Commitar** suas alterações com mensagens significativas

## 📚 Próximos Passos

Aqui estão alguns recursos que você pode implementar:

- [ ] Autenticação de usuário (tokens JWT)
- [ ] Operações CRUD de produtos
- [ ] Funcionalidade de carrinho de compras
- [ ] Gerenciamento de pedidos
- [ ] Integração de pagamento (Mercado Pago, PagSeguro, Stripe)
- [ ] Upload de imagens para produtos
- [ ] Busca e filtragem
- [ ] Gerenciamento de perfil de usuário
- [ ] Painel administrativo
- [ ] Notificações por e-mail/WhatsApp
- [ ] Rastreamento de pedidos
- [ ] Sistema de avaliações e comentários

## 🤝 Contribuindo

1. Faça um fork do repositório
2. Crie uma branch de feature (`git checkout -b feature/recurso-incrivel`)
3. Commit suas alterações (`git commit -m 'Adicionar recurso incrível'`)
4. Push para a branch (`git push origin feature/recurso-incrivel`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT.

## 💬 Suporte

Para suporte, envie um e-mail para contato@loja.com.br ou abra uma issue no repositório.

## 🙏 Agradecimentos

- Equipe Next.js pelo framework incrível
- Comunidade Express.js
- Contribuidores do PostgreSQL
- Equipe Tailwind CSS

---

**Bom Código! 🎉**
