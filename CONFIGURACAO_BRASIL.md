# Configuração para o Brasil 🇧🇷

Este documento descreve todas as configurações específicas do Brasil implementadas no projeto.

## ✅ Configurações Implementadas

### 1. Banco de Dados PostgreSQL

#### Locale e Collation
```sql
CREATE DATABASE ecommerce
    WITH 
    ENCODING = 'UTF8'
    LC_COLLATE = 'pt_BR.UTF-8'
    LC_CTYPE = 'pt_BR.UTF-8'
    TEMPLATE = template0;
```

#### Timezone
```sql
SET timezone = 'America/Sao_Paulo';
```

#### Tabelas em Português
- `usuarios` (ao invés de `users`)
- `produtos` (ao invés de `products`)
- `pedidos` (ao invés de `orders`)
- `itens_pedido` (ao invés de `order_items`)

#### Campos Brasileiros
- **CPF**: `cpf VARCHAR(14)` com formato XXX.XXX.XXX-XX
- **Telefone**: `telefone VARCHAR(20)` com formato (XX) XXXXX-XXXX
- **CEP**: `cep VARCHAR(10)` com formato XXXXX-XXX
- **Estado**: `estado VARCHAR(2)` com validação de UF brasileira
- **Cidade**: `cidade VARCHAR(100)`

### 2. Frontend (Next.js)

#### Locale
```typescript
// next.config.js
i18n: {
  locales: ['pt-BR'],
  defaultLocale: 'pt-BR',
}

// layout.tsx
<html lang="pt-BR">
```

#### Interface em Português
- Todas as páginas traduzidas
- Botões e labels em português
- Mensagens de erro em português
- Categorias brasileiras

#### Páginas Criadas
- `/` - Página inicial
- `/produtos` - Lista de produtos
- `/sobre` - Sobre a empresa

### 3. Formatação de Moeda (BRL)

```typescript
// Arquivo: src/lib/formatters.ts

formatarMoeda(1299.90)
// Resultado: "R$ 1.299,90"

// Configuração
valor.toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
```

### 4. Formatação de Data

```typescript
// Formato brasileiro: DD/MM/AAAA
formatarData(new Date())
// Resultado: "06/10/2025"

// Com hora: DD/MM/AAAA HH:MM
formatarData(new Date(), true)
// Resultado: "06/10/2025 22:54"

// Configuração
{
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
}
```

### 5. Validação e Formatação de CPF

```typescript
// Formatação
formatarCPF('12345678900')
// Resultado: "123.456.789-00"

// Validação com dígitos verificadores
validarCPF('123.456.789-00')
// Resultado: true ou false
```

### 6. Formatação de CEP

```typescript
formatarCEP('01234567')
// Resultado: "01234-567"
```

### 7. Formatação de Telefone

```typescript
// Celular
formatarTelefone('11999999999')
// Resultado: "(11) 99999-9999"

// Fixo
formatarTelefone('1133334444')
// Resultado: "(11) 3333-4444"
```

### 8. Estados Brasileiros

```typescript
// Lista completa de estados
ESTADOS_BRASILEIROS = [
  { sigla: 'SP', nome: 'São Paulo' },
  { sigla: 'RJ', nome: 'Rio de Janeiro' },
  // ... todos os 27 estados
]
```

### 9. Backend API

#### Timezone do PostgreSQL
```typescript
const pool = new Pool({
  // ...
  options: '-c timezone=America/Sao_Paulo',
})
```

#### Servidor Remoto
```typescript
host: process.env.DB_HOST || '192.168.31.162'
```

## 📁 Arquivos Principais

### Banco de Dados
- `packages/api/db/init_pt_BR.sql` - Schema completo em português
- `packages/api/db/create_database.sql` - Criação do banco com locale pt-BR

### Frontend
- `packages/client/src/lib/formatters.ts` - Utilitários de formatação brasileira
- `packages/client/src/app/page.tsx` - Página inicial em português
- `packages/client/src/app/produtos/page.tsx` - Página de produtos
- `packages/client/src/app/sobre/page.tsx` - Página sobre
- `packages/client/next.config.js` - Configuração de locale

### Backend
- `packages/api/src/index.ts` - Servidor com timezone brasileiro
- `packages/api/.env.example` - Configuração para servidor remoto

### Documentação
- `LEIA-ME.md` - Documentação completa em português
- `CONFIGURACAO_BRASIL.md` - Este arquivo

## 🎯 Funcionalidades Brasileiras

### ✅ Implementado
- [x] Locale pt-BR em todo o sistema
- [x] Formatação de moeda em Reais (BRL)
- [x] Formatação de datas no padrão brasileiro
- [x] Timezone America/Sao_Paulo
- [x] Validação de CPF
- [x] Formatação de CEP
- [x] Formatação de telefone brasileiro
- [x] Lista de estados brasileiros (UF)
- [x] Interface completamente em português
- [x] Banco de dados com tabelas em português
- [x] Campos específicos do Brasil (CPF, CEP, UF)

### 🔜 Próximas Implementações
- [ ] Integração com API de CEP (ViaCEP)
- [ ] Validação de CNPJ
- [ ] Integração com Mercado Pago
- [ ] Integração com PagSeguro
- [ ] Cálculo de frete (Correios)
- [ ] Boleto bancário
- [ ] PIX
- [ ] Nota Fiscal Eletrônica (NF-e)
- [ ] Integração com WhatsApp Business

## 🧪 Como Testar

### 1. Testar Formatação de Moeda
```typescript
import { formatarMoeda } from '@/lib/formatters'

console.log(formatarMoeda(1299.90))
// Deve exibir: R$ 1.299,90
```

### 2. Testar Validação de CPF
```typescript
import { validarCPF } from '@/lib/formatters'

console.log(validarCPF('123.456.789-00'))
// Deve retornar true ou false
```

### 3. Testar Timezone do Banco
```sql
SELECT NOW();
-- Deve retornar hora de Brasília (UTC-3)
```

### 4. Testar Interface
1. Acesse http://localhost:3000
2. Verifique se todo o texto está em português
3. Verifique se os preços estão em R$
4. Verifique se as datas estão no formato DD/MM/AAAA

## 📊 Comparação: Antes vs Depois

| Aspecto | Antes (EN) | Depois (pt-BR) |
|---------|-----------|----------------|
| **Locale** | en-US | pt-BR |
| **Moeda** | $1,299.90 | R$ 1.299,90 |
| **Data** | 10/06/2025 | 06/10/2025 |
| **Timezone** | UTC | America/Sao_Paulo |
| **Tabelas** | users, products | usuarios, produtos |
| **Interface** | English | Português |
| **Documentação** | README.md | LEIA-ME.md |

## 🔧 Configurações Adicionais

### PostgreSQL no Windows
Se o locale pt_BR.UTF-8 não estiver disponível, use:
```sql
LC_COLLATE = 'Portuguese_Brazil.1252'
LC_CTYPE = 'Portuguese_Brazil.1252'
```

### Verificar Locales Disponíveis
```sql
SELECT * FROM pg_collation WHERE collname LIKE '%pt%';
```

### Alterar Timezone de uma Sessão
```sql
SET TIME ZONE 'America/Sao_Paulo';
```

## 📞 Suporte

Para dúvidas sobre as configurações brasileiras:
- Email: contato@loja.com.br
- WhatsApp: (11) 99999-9999

## 🎉 Conclusão

O projeto está **100% configurado para o Brasil**, incluindo:
- ✅ Banco de dados com locale pt-BR
- ✅ Interface em português
- ✅ Formatação de moeda, data e documentos brasileiros
- ✅ Timezone de São Paulo
- ✅ Validações específicas do Brasil
- ✅ Documentação em português

**Pronto para uso por empresas brasileiras!** 🇧🇷
