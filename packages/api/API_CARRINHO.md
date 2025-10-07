# API de Carrinho de Compras - Documentação

## Visão Geral

A API de carrinho permite gerenciar o carrinho de compras de usuários logados ou sessões anônimas. Cada carrinho é identificado por um `sessao_id` (para usuários não logados) ou `usuario_id` (para usuários autenticados).

## Headers Necessários

| Header | Tipo | Obrigatório | Descrição |
|--------|------|-------------|-----------|
| `x-session-id` | string | Sim* | ID da sessão (UUID) |
| `x-user-id` | number | Não | ID do usuário logado |

*Obrigatório para usuários não logados

## Endpoints

### 1. Obter Carrinho

**Endpoint:** `GET /api/carrinho`

**Descrição:** Retorna o carrinho atual com todos os itens e resumo.

**Headers:**
```
x-session-id: sessao_1234567890_abc123
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "dados": {
    "carrinho_id": 1,
    "sessao_id": "sessao_1234567890_abc123",
    "usuario_id": null,
    "itens": [
      {
        "id": 1,
        "carrinho_id": 1,
        "produto_id": 1,
        "quantidade": 2,
        "preco_unitario": 2999.90,
        "data_adicionado": "2025-10-06T23:00:00.000Z",
        "nome": "Notebook Dell Inspiron 15\"",
        "descricao": "Notebook com processador Intel Core i5...",
        "url_imagem": "https://exemplo.com/notebook.jpg",
        "quantidade_estoque": 25,
        "categoria": "Eletrônicos",
        "ativo": true,
        "subtotal": "5999.80"
      }
    ],
    "resumo": {
      "total_itens": 1,
      "total_quantidade": 2,
      "valor_total": "5999.80"
    }
  }
}
```

---

### 2. Adicionar Produto ao Carrinho

**Endpoint:** `POST /api/carrinho`

**Descrição:** Adiciona um produto ao carrinho ou incrementa a quantidade se já existir.

**Headers:**
```
Content-Type: application/json
x-session-id: sessao_1234567890_abc123
```

**Body:**
```json
{
  "produto_id": 1,
  "quantidade": 2
}
```

**Resposta de Sucesso (201):**
```json
{
  "sucesso": true,
  "mensagem": "Produto adicionado ao carrinho",
  "dados": {
    "item_id": 1,
    "produto_id": 1,
    "quantidade": 2,
    "preco_unitario": 2999.90,
    "sessao_id": "sessao_1234567890_abc123"
  }
}
```

**Resposta de Erro - Produto não encontrado (404):**
```json
{
  "sucesso": false,
  "erro": "Produto não encontrado",
  "mensagem": "O produto não existe ou não está disponível"
}
```

**Resposta de Erro - Estoque insuficiente (400):**
```json
{
  "sucesso": false,
  "erro": "Estoque insuficiente",
  "mensagem": "Apenas 5 unidade(s) disponível(is)"
}
```

---

### 3. Atualizar Quantidade de Item

**Endpoint:** `PUT /api/carrinho/itens/:itemId`

**Descrição:** Atualiza a quantidade de um item específico no carrinho.

**Parâmetros de Rota:**
- `itemId` (number): ID do item no carrinho

**Body:**
```json
{
  "quantidade": 3
}
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "mensagem": "Quantidade atualizada",
  "dados": {
    "id": 1,
    "carrinho_id": 1,
    "produto_id": 1,
    "quantidade": 3,
    "preco_unitario": 2999.90,
    "data_adicionado": "2025-10-06T23:00:00.000Z",
    "data_atualizacao": "2025-10-06T23:30:00.000Z"
  }
}
```

**Resposta de Erro - Item não encontrado (404):**
```json
{
  "sucesso": false,
  "erro": "Item não encontrado",
  "mensagem": "O item não existe no carrinho"
}
```

---

### 4. Remover Item do Carrinho

**Endpoint:** `DELETE /api/carrinho/itens/:itemId`

**Descrição:** Remove um item específico do carrinho.

**Parâmetros de Rota:**
- `itemId` (number): ID do item no carrinho

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "mensagem": "Item removido do carrinho"
}
```

**Resposta de Erro (404):**
```json
{
  "sucesso": false,
  "erro": "Item não encontrado",
  "mensagem": "O item não existe no carrinho"
}
```

---

### 5. Limpar Carrinho

**Endpoint:** `DELETE /api/carrinho`

**Descrição:** Remove todos os itens do carrinho.

**Headers:**
```
x-session-id: sessao_1234567890_abc123
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "mensagem": "Carrinho limpo com sucesso"
}
```

---

## Exemplos de Uso

### JavaScript/TypeScript (Frontend)

```typescript
// Gerar ou recuperar sessão ID
const obterSessaoId = (): string => {
  let sessaoId = localStorage.getItem('sessao_id')
  if (!sessaoId) {
    sessaoId = `sessao_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem('sessao_id', sessaoId)
  }
  return sessaoId
}

// Buscar carrinho
async function buscarCarrinho() {
  const sessaoId = obterSessaoId()
  
  const response = await fetch('/api/carrinho', {
    headers: {
      'x-session-id': sessaoId
    }
  })
  
  const data = await response.json()
  console.log('Carrinho:', data.dados)
}

// Adicionar produto ao carrinho
async function adicionarAoCarrinho(produtoId: number, quantidade: number) {
  const sessaoId = obterSessaoId()
  
  const response = await fetch('/api/carrinho', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-session-id': sessaoId
    },
    body: JSON.stringify({
      produto_id: produtoId,
      quantidade
    })
  })
  
  const data = await response.json()
  
  if (data.sucesso) {
    console.log('Produto adicionado!')
  } else {
    console.error('Erro:', data.mensagem)
  }
}

// Atualizar quantidade
async function atualizarQuantidade(itemId: number, quantidade: number) {
  const response = await fetch(`/api/carrinho/itens/${itemId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ quantidade })
  })
  
  const data = await response.json()
  console.log('Quantidade atualizada:', data)
}

// Remover item
async function removerItem(itemId: number) {
  const response = await fetch(`/api/carrinho/itens/${itemId}`, {
    method: 'DELETE'
  })
  
  const data = await response.json()
  console.log('Item removido:', data)
}

// Limpar carrinho
async function limparCarrinho() {
  const sessaoId = obterSessaoId()
  
  const response = await fetch('/api/carrinho', {
    method: 'DELETE',
    headers: {
      'x-session-id': sessaoId
    }
  })
  
  const data = await response.json()
  console.log('Carrinho limpo:', data)
}
```

### cURL

```bash
# Obter carrinho
curl -H "x-session-id: sessao_123" http://localhost:3001/api/carrinho

# Adicionar produto
curl -X POST http://localhost:3001/api/carrinho \
  -H "Content-Type: application/json" \
  -H "x-session-id: sessao_123" \
  -d '{"produto_id": 1, "quantidade": 2}'

# Atualizar quantidade
curl -X PUT http://localhost:3001/api/carrinho/itens/1 \
  -H "Content-Type: application/json" \
  -d '{"quantidade": 3}'

# Remover item
curl -X DELETE http://localhost:3001/api/carrinho/itens/1

# Limpar carrinho
curl -X DELETE http://localhost:3001/api/carrinho \
  -H "x-session-id: sessao_123"
```

---

## Regras de Negócio

### Validações

1. **Estoque**: Não é possível adicionar mais itens do que há em estoque
2. **Quantidade mínima**: A quantidade deve ser sempre >= 1
3. **Produto ativo**: Apenas produtos ativos podem ser adicionados
4. **Produto único**: Cada produto aparece apenas uma vez no carrinho (quantidade é incrementada)

### Comportamento

1. **Carrinho automático**: Um carrinho é criado automaticamente na primeira adição
2. **Preço fixo**: O preço é capturado no momento da adição (não muda se o produto for atualizado)
3. **Atualização de estoque**: O estoque é verificado em cada operação
4. **Limpeza automática**: Carrinhos de sessões antigas são removidos periodicamente

---

## Estrutura do Banco de Dados

### Tabela: carrinhos

```sql
CREATE TABLE carrinhos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER,
    sessao_id VARCHAR(255),
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Tabela: itens_carrinho

```sql
CREATE TABLE itens_carrinho (
    id SERIAL PRIMARY KEY,
    carrinho_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL DEFAULT 1,
    preco_unitario DECIMAL(10, 2) NOT NULL,
    data_adicionado TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## Códigos de Status HTTP

| Código | Descrição |
|--------|-----------|
| 200 | Sucesso |
| 201 | Criado com sucesso |
| 400 | Requisição inválida (ex: estoque insuficiente) |
| 404 | Recurso não encontrado |
| 500 | Erro interno do servidor |

---

## Segurança

- ✅ Validação de entrada
- ✅ Prepared statements (proteção contra SQL injection)
- ✅ Verificação de estoque em tempo real
- ✅ Isolamento de carrinhos por sessão/usuário

---

## Performance

- ✅ Índices em chaves estrangeiras
- ✅ Connection pooling
- ✅ Queries otimizadas com JOINs
- ✅ Atualização automática de timestamps

---

## Próximas Funcionalidades

- [ ] Cupons de desconto
- [ ] Cálculo de frete
- [ ] Carrinho persistente entre dispositivos (usuários logados)
- [ ] Produtos salvos para depois
- [ ] Histórico de carrinhos abandonados
- [ ] Notificações de preço
