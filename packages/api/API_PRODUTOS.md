# API de Produtos - Documentação

## Endpoints Disponíveis

### 1. Listar Produtos (com paginação, ordenação e filtros)

**Endpoint:** `GET /api/produtos`

**Descrição:** Retorna uma lista paginada de produtos com suporte a ordenação e filtragem.

**Query Parameters:**

| Parâmetro | Tipo | Padrão | Descrição |
|-----------|------|--------|-----------|
| `page` | number | 1 | Número da página |
| `limit` | number | 12 | Itens por página (máx: 100) |
| `ordenar` | string | data_criacao | Campo para ordenação: `nome`, `preco`, `data_criacao`, `quantidade_estoque` |
| `ordem` | string | desc | Direção: `asc` ou `desc` |
| `categoria` | string | - | Filtrar por categoria específica |
| `busca` | string | - | Buscar por nome ou descrição |
| `preco_min` | number | - | Preço mínimo |
| `preco_max` | number | - | Preço máximo |
| `ativo` | boolean | true | Filtrar produtos ativos |

**Exemplo de Requisição:**
```
GET /api/produtos?page=1&limit=12&ordenar=preco&ordem=asc&categoria=Eletrônicos
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "dados": [
    {
      "id": 1,
      "nome": "Notebook Dell Inspiron 15\"",
      "descricao": "Notebook com processador Intel Core i5, 8GB RAM, 256GB SSD",
      "preco": 2999.90,
      "url_imagem": "https://exemplo.com/notebook.jpg",
      "quantidade_estoque": 25,
      "categoria": "Eletrônicos",
      "ativo": true,
      "data_criacao": "2025-10-06T23:00:00.000Z",
      "data_atualizacao": "2025-10-06T23:00:00.000Z"
    }
  ],
  "paginacao": {
    "pagina_atual": 1,
    "itens_por_pagina": 12,
    "total_itens": 8,
    "total_paginas": 1,
    "tem_proxima": false,
    "tem_anterior": false
  },
  "filtros": {
    "ordenar": "preco",
    "ordem": "asc",
    "categoria": "Eletrônicos",
    "busca": null,
    "preco_min": null,
    "preco_max": null,
    "ativo": true
  }
}
```

**Resposta de Erro (500):**
```json
{
  "sucesso": false,
  "erro": "Erro ao buscar produtos",
  "mensagem": "Detalhes do erro"
}
```

---

### 2. Obter Produto por ID

**Endpoint:** `GET /api/produtos/:id`

**Descrição:** Retorna os detalhes de um produto específico.

**Parâmetros de Rota:**
- `id` (number): ID do produto

**Exemplo de Requisição:**
```
GET /api/produtos/1
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "dados": {
    "id": 1,
    "nome": "Notebook Dell Inspiron 15\"",
    "descricao": "Notebook com processador Intel Core i5, 8GB RAM, 256GB SSD",
    "preco": 2999.90,
    "url_imagem": "https://exemplo.com/notebook.jpg",
    "quantidade_estoque": 25,
    "categoria": "Eletrônicos",
    "ativo": true,
    "data_criacao": "2025-10-06T23:00:00.000Z",
    "data_atualizacao": "2025-10-06T23:00:00.000Z"
  }
}
```

**Resposta de Erro (404):**
```json
{
  "sucesso": false,
  "erro": "Produto não encontrado",
  "mensagem": "Produto com ID 999 não existe"
}
```

---

### 3. Listar Categorias

**Endpoint:** `GET /api/produtos/categorias/listar`

**Descrição:** Retorna lista de categorias disponíveis com contagem de produtos.

**Exemplo de Requisição:**
```
GET /api/produtos/categorias/listar
```

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "dados": [
    {
      "categoria": "Armazenamento",
      "total_produtos": "1"
    },
    {
      "categoria": "Áudio",
      "total_produtos": "1"
    },
    {
      "categoria": "Eletrônicos",
      "total_produtos": "2"
    },
    {
      "categoria": "Hardware",
      "total_produtos": "1"
    },
    {
      "categoria": "Periféricos",
      "total_produtos": "3"
    }
  ]
}
```

---

## Exemplos de Uso

### JavaScript/TypeScript (Frontend)

```typescript
// Buscar produtos com filtros
async function buscarProdutos() {
  const params = new URLSearchParams({
    page: '1',
    limit: '12',
    ordenar: 'preco',
    ordem: 'asc',
    categoria: 'Eletrônicos'
  })

  const response = await fetch(`/api/produtos?${params.toString()}`)
  const data = await response.json()

  if (data.sucesso) {
    console.log('Produtos:', data.dados)
    console.log('Total:', data.paginacao.total_itens)
  }
}

// Buscar produto específico
async function buscarProduto(id: number) {
  const response = await fetch(`/api/produtos/${id}`)
  const data = await response.json()

  if (data.sucesso) {
    console.log('Produto:', data.dados)
  }
}

// Buscar categorias
async function buscarCategorias() {
  const response = await fetch('/api/produtos/categorias/listar')
  const data = await response.json()

  if (data.sucesso) {
    console.log('Categorias:', data.dados)
  }
}
```

### cURL

```bash
# Listar produtos
curl "http://localhost:3001/api/produtos?page=1&limit=12&ordenar=preco&ordem=asc"

# Buscar produto por ID
curl "http://localhost:3001/api/produtos/1"

# Listar categorias
curl "http://localhost:3001/api/produtos/categorias/listar"

# Buscar produtos por categoria
curl "http://localhost:3001/api/produtos?categoria=Eletrônicos"

# Buscar produtos por nome
curl "http://localhost:3001/api/produtos?busca=notebook"

# Filtrar por faixa de preço
curl "http://localhost:3001/api/produtos?preco_min=100&preco_max=500"
```

---

## Códigos de Status HTTP

| Código | Descrição |
|--------|-----------|
| 200 | Sucesso |
| 404 | Produto não encontrado |
| 500 | Erro interno do servidor |

---

## Notas Importantes

1. **Paginação**: O limite máximo de itens por página é 100
2. **Ordenação**: Campos válidos são: `nome`, `preco`, `data_criacao`, `quantidade_estoque`
3. **Busca**: A busca é case-insensitive e busca em nome e descrição
4. **Filtros**: Múltiplos filtros podem ser combinados
5. **Timezone**: Todas as datas estão em timezone America/Sao_Paulo (Brasília)

---

## Performance

- Todas as queries utilizam índices do PostgreSQL
- Paginação implementada com LIMIT e OFFSET
- Queries otimizadas com prepared statements
- Connection pooling configurado

---

## Segurança

- Validação de parâmetros de entrada
- Proteção contra SQL injection via prepared statements
- CORS habilitado
- Limite de itens por página para prevenir sobrecarga

---

## Próximas Funcionalidades

- [ ] Endpoint POST para criar produtos (admin)
- [ ] Endpoint PUT para atualizar produtos (admin)
- [ ] Endpoint DELETE para remover produtos (admin)
- [ ] Autenticação e autorização
- [ ] Upload de imagens
- [ ] Avaliações e comentários
- [ ] Produtos relacionados
- [ ] Histórico de preços
