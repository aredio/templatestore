# API de Autenticação - Documentação

## Visão Geral

Sistema de autenticação seguro usando JWT (JSON Web Tokens) e bcrypt para hash de senhas. Os tokens são armazenados em cookies HttpOnly para máxima segurança.

## Segurança

- ✅ Senhas hasheadas com bcrypt (10 rounds)
- ✅ JWT armazenado em cookie HttpOnly
- ✅ Tokens expiram em 7 dias
- ✅ Validação de email e senha
- ✅ Proteção contra SQL injection
- ✅ CORS configurado

## Endpoints

### 1. Registrar Usuário

**Endpoint:** `POST /api/auth/register`

**Descrição:** Cria uma nova conta de usuário.

**Body:**
```json
{
  "nome_usuario": "joao_silva",
  "email": "joao@email.com.br",
  "senha": "senha123",
  "nome_completo": "João da Silva",
  "telefone": "(11) 99999-9999",
  "cpf": "123.456.789-00"
}
```

**Campos Obrigatórios:**
- `nome_usuario` (mínimo 3 caracteres)
- `email` (formato válido)
- `senha` (mínimo 6 caracteres)

**Campos Opcionais:**
- `nome_completo`
- `telefone`
- `cpf` (validado se fornecido)

**Resposta de Sucesso (201):**
```json
{
  "sucesso": true,
  "mensagem": "Usuário registrado com sucesso",
  "dados": {
    "id": 1,
    "nome_usuario": "joao_silva",
    "email": "joao@email.com.br",
    "nome_completo": "João da Silva",
    "data_criacao": "2025-10-06T23:00:00.000Z"
  }
}
```

**Cookies Definidos:**
- `auth_token` - JWT token (HttpOnly, 7 dias)

**Erros Possíveis:**

**400 - Dados incompletos:**
```json
{
  "sucesso": false,
  "erro": "Dados incompletos",
  "mensagem": "Nome de usuário, email e senha são obrigatórios"
}
```

**409 - Email já existe:**
```json
{
  "sucesso": false,
  "erro": "Email já cadastrado",
  "mensagem": "Este email já está em uso"
}
```

---

### 2. Fazer Login

**Endpoint:** `POST /api/auth/login`

**Descrição:** Autentica um usuário existente.

**Body:**
```json
{
  "email": "joao@email.com.br",
  "senha": "senha123"
}
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "mensagem": "Login realizado com sucesso",
  "dados": {
    "id": 1,
    "nome_usuario": "joao_silva",
    "email": "joao@email.com.br",
    "nome_completo": "João da Silva"
  }
}
```

**Cookies Definidos:**
- `auth_token` - JWT token (HttpOnly, 7 dias)

**Erros Possíveis:**

**401 - Credenciais inválidas:**
```json
{
  "sucesso": false,
  "erro": "Credenciais inválidas",
  "mensagem": "Email ou senha incorretos"
}
```

---

### 3. Fazer Logout

**Endpoint:** `POST /api/auth/logout`

**Descrição:** Remove o token de autenticação.

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "mensagem": "Logout realizado com sucesso"
}
```

**Cookies Removidos:**
- `auth_token`

---

### 4. Obter Usuário Atual

**Endpoint:** `GET /api/auth/me`

**Descrição:** Retorna informações do usuário autenticado.

**Headers Necessários:**
- Cookie com `auth_token`

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "dados": {
    "id": 1,
    "nome_usuario": "joao_silva",
    "email": "joao@email.com.br",
    "nome_completo": "João da Silva",
    "telefone": "(11) 99999-9999",
    "cpf": "123.456.789-00",
    "data_criacao": "2025-10-06T23:00:00.000Z"
  }
}
```

**Erros Possíveis:**

**401 - Não autenticado:**
```json
{
  "sucesso": false,
  "erro": "Não autenticado",
  "mensagem": "Token de autenticação não fornecido"
}
```

**401 - Token inválido:**
```json
{
  "sucesso": false,
  "erro": "Token inválido",
  "mensagem": "O token de autenticação é inválido"
}
```

**401 - Token expirado:**
```json
{
  "sucesso": false,
  "erro": "Token expirado",
  "mensagem": "O token de autenticação expirou. Faça login novamente."
}
```

---

### 5. Atualizar Perfil

**Endpoint:** `PUT /api/auth/perfil`

**Descrição:** Atualiza informações do perfil do usuário.

**Headers Necessários:**
- Cookie com `auth_token`

**Body:**
```json
{
  "nome_completo": "João da Silva Santos",
  "telefone": "(11) 98888-7777"
}
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "mensagem": "Perfil atualizado com sucesso",
  "dados": {
    "id": 1,
    "nome_usuario": "joao_silva",
    "email": "joao@email.com.br",
    "nome_completo": "João da Silva Santos",
    "telefone": "(11) 98888-7777",
    "cpf": "123.456.789-00"
  }
}
```

---

## Middleware de Autenticação

### verificarAutenticacao

Middleware que protege rotas, exigindo autenticação.

**Uso:**
```typescript
import { verificarAutenticacao } from './middleware/auth';

router.get('/rota-protegida', verificarAutenticacao, (req, res) => {
  // req.usuario contém os dados do usuário
  console.log(req.usuario.id);
  console.log(req.usuario.email);
});
```

### autenticacaoOpcional

Middleware que adiciona informações do usuário se autenticado, mas não retorna erro se não estiver.

**Uso:**
```typescript
import { autenticacaoOpcional } from './middleware/auth';

router.get('/rota-publica', autenticacaoOpcional, (req, res) => {
  if (req.usuario) {
    // Usuário está logado
  } else {
    // Usuário não está logado
  }
});
```

---

## Exemplos de Uso

### JavaScript/TypeScript (Frontend)

```typescript
// Registrar
async function registrar() {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include', // IMPORTANTE: incluir cookies
    body: JSON.stringify({
      nome_usuario: 'joao_silva',
      email: 'joao@email.com.br',
      senha: 'senha123'
    })
  });
  
  const data = await response.json();
  console.log(data);
}

// Login
async function login() {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',
    body: JSON.stringify({
      email: 'joao@email.com.br',
      senha: 'senha123'
    })
  });
  
  const data = await response.json();
  console.log(data);
}

// Verificar autenticação
async function verificarAuth() {
  const response = await fetch('/api/auth/me', {
    credentials: 'include'
  });
  
  if (response.ok) {
    const data = await response.json();
    console.log('Usuário:', data.dados);
  } else {
    console.log('Não autenticado');
  }
}

// Logout
async function logout() {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include'
  });
}
```

### cURL

```bash
# Registrar
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "nome_usuario": "joao_silva",
    "email": "joao@email.com.br",
    "senha": "senha123"
  }'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "joao@email.com.br",
    "senha": "senha123"
  }'

# Verificar autenticação
curl http://localhost:3001/api/auth/me \
  -b cookies.txt

# Logout
curl -X POST http://localhost:3001/api/auth/logout \
  -b cookies.txt
```

---

## Estrutura do Token JWT

**Payload:**
```json
{
  "id": 1,
  "email": "joao@email.com.br",
  "nome_usuario": "joao_silva",
  "iat": 1696636800,
  "exp": 1697241600
}
```

**Expiração:** 7 dias

---

## Configuração

### Variáveis de Ambiente

```env
JWT_SECRET=sua_chave_secreta_super_segura_mude_em_producao_12345
NODE_ENV=development
```

⚠️ **IMPORTANTE:** Mude o `JWT_SECRET` em produção!

---

## Segurança - Boas Práticas

### ✅ Implementado

1. **Senhas hasheadas** - bcrypt com 10 rounds
2. **HttpOnly cookies** - JavaScript não pode acessar
3. **SameSite: lax** - Proteção contra CSRF
4. **Secure em produção** - HTTPS apenas
5. **Validação de entrada** - Email, senha, CPF
6. **Prepared statements** - Proteção SQL injection
7. **Tokens com expiração** - 7 dias

### 🔒 Recomendações Adicionais

1. **Rate limiting** - Limitar tentativas de login
2. **2FA** - Autenticação de dois fatores
3. **Email verification** - Verificar email no registro
4. **Password reset** - Recuperação de senha
5. **Refresh tokens** - Renovação automática
6. **Audit logs** - Registrar acessos

---

## Códigos de Status HTTP

| Código | Descrição |
|--------|-----------|
| 200 | Sucesso |
| 201 | Criado com sucesso |
| 400 | Requisição inválida |
| 401 | Não autenticado |
| 404 | Usuário não encontrado |
| 409 | Conflito (email/usuário já existe) |
| 500 | Erro interno do servidor |

---

## Próximas Funcionalidades

- [ ] Recuperação de senha por email
- [ ] Verificação de email
- [ ] Autenticação de dois fatores (2FA)
- [ ] OAuth (Google, Facebook)
- [ ] Refresh tokens
- [ ] Rate limiting
- [ ] Bloqueio de conta após tentativas falhas
- [ ] Histórico de logins
- [ ] Sessões múltiplas
- [ ] Revogação de tokens
