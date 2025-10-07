'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { RespostaProdutos, Produto, Categoria } from '@/types/produto'
import ProdutoCard from '@/components/ProdutoCard'
import LoadingProdutos from '@/components/LoadingProdutos'
import ErroProdutos from '@/components/ErroProdutos'
import ProdutosVazios from '@/components/ProdutosVazios'
import Paginacao from '@/components/Paginacao'

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  
  // Estados de filtros e ordenação
  const [paginaAtual, setPaginaAtual] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)
  const [ordenarPor, setOrdenarPor] = useState('data_criacao')
  const [ordem, setOrdem] = useState<'asc' | 'desc'>('desc')
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('')
  const [termoBusca, setTermoBusca] = useState('')
  const [buscaAtiva, setBuscaAtiva] = useState('')
  const [paginacaoInfo, setPaginacaoInfo] = useState<any>(null)

  // Função para buscar produtos
  const buscarProdutos = useCallback(async () => {
    try {
      setCarregando(true)
      setErro(null)

      // Construir URL com parâmetros
      const params = new URLSearchParams({
        page: paginaAtual.toString(),
        limit: '12',
        ordenar: ordenarPor,
        ordem: ordem,
      })

      if (categoriaSelecionada) {
        params.append('categoria', categoriaSelecionada)
      }

      if (buscaAtiva) {
        params.append('busca', buscaAtiva)
      }

      const response = await fetch(`/api/produtos?${params.toString()}`)
      
      if (!response.ok) {
        throw new Error('Erro ao buscar produtos')
      }

      const data: RespostaProdutos = await response.json()

      if (data.sucesso) {
        setProdutos(data.dados)
        setPaginacaoInfo(data.paginacao)
        setTotalPaginas(data.paginacao.total_paginas)
      } else {
        throw new Error('Resposta inválida da API')
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao carregar produtos')
    } finally {
      setCarregando(false)
    }
  }, [paginaAtual, ordenarPor, ordem, categoriaSelecionada, buscaAtiva])

  // Função para buscar categorias
  const buscarCategorias = async () => {
    try {
      const response = await fetch('/api/produtos/categorias/listar')
      if (response.ok) {
        const data = await response.json()
        if (data.sucesso) {
          setCategorias(data.dados)
        }
      }
    } catch (error) {
      console.error('Erro ao buscar categorias:', error)
    }
  }

  // Carregar produtos e categorias ao montar o componente
  useEffect(() => {
    buscarProdutos()
  }, [buscarProdutos])

  useEffect(() => {
    buscarCategorias()
  }, [])

  // Handlers
  const handleMudarPagina = (novaPagina: number) => {
    setPaginaAtual(novaPagina)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBuscar = (e: React.FormEvent) => {
    e.preventDefault()
    setBuscaAtiva(termoBusca)
    setPaginaAtual(1)
  }

  const handleLimparFiltros = () => {
    setCategoriaSelecionada('')
    setTermoBusca('')
    setBuscaAtiva('')
    setOrdenarPor('data_criacao')
    setOrdem('desc')
    setPaginaAtual(1)
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Navegação */}
        <div className="mb-8">
          <Link href="/" className="text-primary-600 hover:text-primary-700 font-medium">
            ← Voltar para Início
          </Link>
        </div>

        {/* Cabeçalho */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Nossos Produtos</h1>
          {paginacaoInfo && (
            <p className="text-gray-600">
              Mostrando {paginacaoInfo.total_itens} produto{paginacaoInfo.total_itens !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Filtros e Busca */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid md:grid-cols-4 gap-4">
            {/* Busca */}
            <form onSubmit={handleBuscar} className="md:col-span-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Buscar produtos..."
                  value={termoBusca}
                  onChange={(e) => setTermoBusca(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Buscar
                </button>
              </div>
            </form>

            {/* Categoria */}
            <select
              value={categoriaSelecionada}
              onChange={(e) => {
                setCategoriaSelecionada(e.target.value)
                setPaginaAtual(1)
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todas as Categorias</option>
              {categorias.map((cat) => (
                <option key={cat.categoria} value={cat.categoria}>
                  {cat.categoria} ({cat.total_produtos})
                </option>
              ))}
            </select>

            {/* Ordenação */}
            <select
              value={`${ordenarPor}-${ordem}`}
              onChange={(e) => {
                const [campo, direcao] = e.target.value.split('-')
                setOrdenarPor(campo)
                setOrdem(direcao as 'asc' | 'desc')
                setPaginaAtual(1)
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="data_criacao-desc">Mais Recentes</option>
              <option value="data_criacao-asc">Mais Antigos</option>
              <option value="preco-asc">Menor Preço</option>
              <option value="preco-desc">Maior Preço</option>
              <option value="nome-asc">Nome (A-Z)</option>
              <option value="nome-desc">Nome (Z-A)</option>
            </select>
          </div>

          {/* Botão Limpar Filtros */}
          {(categoriaSelecionada || buscaAtiva || ordenarPor !== 'data_criacao' || ordem !== 'desc') && (
            <div className="mt-4">
              <button
                onClick={handleLimparFiltros}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                ✕ Limpar todos os filtros
              </button>
            </div>
          )}
        </div>

        {/* Conteúdo Principal */}
        {carregando ? (
          <LoadingProdutos />
        ) : erro ? (
          <ErroProdutos mensagem={erro} aoTentarNovamente={buscarProdutos} />
        ) : produtos.length === 0 ? (
          <ProdutosVazios />
        ) : (
          <>
            {/* Grid de Produtos */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {produtos.map((produto) => (
                <ProdutoCard key={produto.id} produto={produto} />
              ))}
            </div>

            {/* Paginação */}
            {paginacaoInfo && (
              <Paginacao
                paginacao={paginacaoInfo}
                aoMudarPagina={handleMudarPagina}
              />
            )}
          </>
        )}
      </div>
    </main>
  )
}
