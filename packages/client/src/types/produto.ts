// Tipos para produtos

export interface Produto {
  id: number
  nome: string
  descricao: string
  preco: number
  url_imagem: string
  quantidade_estoque: number
  categoria: string
  ativo: boolean
  data_criacao: string
  data_atualizacao: string
}

export interface PaginacaoInfo {
  pagina_atual: number
  itens_por_pagina: number
  total_itens: number
  total_paginas: number
  tem_proxima: boolean
  tem_anterior: boolean
}

export interface FiltrosProdutos {
  ordenar: string
  ordem: 'asc' | 'desc'
  categoria: string | null
  busca: string | null
  preco_min: number | null
  preco_max: number | null
  ativo: boolean
}

export interface RespostaProdutos {
  sucesso: boolean
  dados: Produto[]
  paginacao: PaginacaoInfo
  filtros: FiltrosProdutos
}

export interface RespostaProduto {
  sucesso: boolean
  dados: Produto
}

export interface RespostaErro {
  sucesso: false
  erro: string
  mensagem: string
}

export interface Categoria {
  categoria: string
  total_produtos: number
}

export interface RespostaCategorias {
  sucesso: boolean
  dados: Categoria[]
}
