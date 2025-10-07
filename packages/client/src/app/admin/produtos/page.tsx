'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import TabelaProdutos from '@/components/admin/TabelaProdutos'
import FormularioProduto from '@/components/admin/FormularioProduto'

interface Produto {
  id: number
  nome: string
  descricao: string
  preco: number
  url_imagem: string
  quantidade_estoque: number
  categoria: string
  ativo: boolean
  data_criacao: string
}

export default function AdminProdutosPage() {
  const router = useRouter()
  const { autenticado, ehAdmin, verificarAutenticacao, carregando: authCarregando } = useAuthStore()
  
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [produtosFiltrados, setProdutosFiltrados] = useState<Produto[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [produtoEditando, setProdutoEditando] = useState<Produto | null>(null)
  const [salvando, setSalvando] = useState(false)
  
  // Filtros
  const [busca, setBusca] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [statusFiltro, setStatusFiltro] = useState<'todos' | 'ativo' | 'inativo'>('todos')

  useEffect(() => {
    verificarAutenticacao()
  }, [verificarAutenticacao])

  useEffect(() => {
    if (!authCarregando && (!autenticado || !ehAdmin())) {
      router.push('/login')
    }
  }, [autenticado, authCarregando, ehAdmin, router])

  useEffect(() => {
    if (autenticado && ehAdmin()) {
      buscarProdutos()
    }
  }, [autenticado, ehAdmin])

  // Aplicar filtros
  useEffect(() => {
    let resultado = [...produtos]

    // Filtro de busca
    if (busca) {
      resultado = resultado.filter(p =>
        p.nome.toLowerCase().includes(busca.toLowerCase()) ||
        p.descricao.toLowerCase().includes(busca.toLowerCase())
      )
    }

    // Filtro de categoria
    if (categoriaFiltro) {
      resultado = resultado.filter(p => p.categoria === categoriaFiltro)
    }

    // Filtro de status
    if (statusFiltro !== 'todos') {
      resultado = resultado.filter(p => p.ativo === (statusFiltro === 'ativo'))
    }

    setProdutosFiltrados(resultado)
  }, [produtos, busca, categoriaFiltro, statusFiltro])

  const buscarProdutos = async () => {
    try {
      setCarregando(true)
      setErro(null)

      const response = await fetch('/api/admin/produtos?limit=100', {
        credentials: 'include'
      })

      if (!response.ok) {
        throw new Error('Erro ao buscar produtos')
      }

      const data = await response.json()
      setProdutos(data.dados)
    } catch (error) {
      console.error('Erro ao buscar produtos:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao carregar produtos')
    } finally {
      setCarregando(false)
    }
  }

  const handleSalvarProduto = async (dadosProduto: Omit<Produto, 'id'>) => {
    try {
      setSalvando(true)
      setErro(null)

      const url = produtoEditando
        ? `/api/admin/produtos/${produtoEditando.id}`
        : '/api/admin/produtos'

      const method = produtoEditando ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(dadosProduto)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.mensagem || 'Erro ao salvar produto')
      }

      // Atualizar lista
      await buscarProdutos()
      
      // Fechar formulário
      setMostrarFormulario(false)
      setProdutoEditando(null)

      // Mostrar mensagem de sucesso (você pode adicionar um toast aqui)
      alert(data.mensagem || 'Produto salvo com sucesso!')
    } catch (error) {
      console.error('Erro ao salvar produto:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao salvar produto')
      throw error
    } finally {
      setSalvando(false)
    }
  }

  const handleEditarProduto = (produto: Produto) => {
    setProdutoEditando(produto)
    setMostrarFormulario(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeletarProduto = async (id: number) => {
    try {
      setErro(null)

      const response = await fetch(`/api/admin/produtos/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.mensagem || 'Erro ao deletar produto')
      }

      // Atualizar lista
      await buscarProdutos()

      alert(data.mensagem || 'Produto removido com sucesso!')
    } catch (error) {
      console.error('Erro ao deletar produto:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao deletar produto')
    }
  }

  const handleToggleAtivo = async (id: number) => {
    try {
      setErro(null)

      const response = await fetch(`/api/admin/produtos/${id}/toggle-ativo`, {
        method: 'PATCH',
        credentials: 'include'
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.mensagem || 'Erro ao alterar status')
      }

      // Atualizar lista
      await buscarProdutos()
    } catch (error) {
      console.error('Erro ao alterar status:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao alterar status')
    }
  }

  const handleNovoProduto = () => {
    setProdutoEditando(null)
    setMostrarFormulario(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelarFormulario = () => {
    setMostrarFormulario(false)
    setProdutoEditando(null)
  }

  const categorias = Array.from(new Set(produtos.map(p => p.categoria).filter(Boolean)))

  if (authCarregando || !autenticado || !ehAdmin()) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verificando permissões...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Link href="/admin" className="text-primary-600 hover:text-primary-700 font-medium mb-2 inline-block">
                ← Voltar ao Dashboard
              </Link>
              <h1 className="text-4xl font-bold text-gray-900">Gerenciar Produtos</h1>
            </div>
            {!mostrarFormulario && (
              <button
                onClick={handleNovoProduto}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Novo Produto
              </button>
            )}
          </div>
        </div>

        {/* Erro Global */}
        {erro && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{erro}</p>
          </div>
        )}

        {/* Formulário */}
        {mostrarFormulario && (
          <div className="mb-8">
            <FormularioProduto
              produto={produtoEditando}
              aoSalvar={handleSalvarProduto}
              aoCancelar={handleCancelarFormulario}
              carregando={salvando}
            />
          </div>
        )}

        {/* Filtros */}
        {!mostrarFormulario && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {/* Busca */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Buscar
                </label>
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Nome ou descrição..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Categoria */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria
                </label>
                <select
                  value={categoriaFiltro}
                  onChange={(e) => setCategoriaFiltro(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Todas</option>
                  {categorias.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={statusFiltro}
                  onChange={(e) => setStatusFiltro(e.target.value as any)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="todos">Todos</option>
                  <option value="ativo">Ativos</option>
                  <option value="inativo">Inativos</option>
                </select>
              </div>
            </div>

            {/* Limpar Filtros */}
            {(busca || categoriaFiltro || statusFiltro !== 'todos') && (
              <button
                onClick={() => {
                  setBusca('')
                  setCategoriaFiltro('')
                  setStatusFiltro('todos')
                }}
                className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
              >
                ✕ Limpar filtros
              </button>
            )}
          </div>
        )}

        {/* Tabela */}
        {!mostrarFormulario && (
          <>
            {carregando ? (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Carregando produtos...</p>
              </div>
            ) : (
              <>
                <div className="mb-4 text-sm text-gray-600">
                  Mostrando {produtosFiltrados.length} de {produtos.length} produtos
                </div>
                <TabelaProdutos
                  produtos={produtosFiltrados}
                  aoEditar={handleEditarProduto}
                  aoDeletar={handleDeletarProduto}
                  aoToggleAtivo={handleToggleAtivo}
                />
              </>
            )}
          </>
        )}
      </div>
    </main>
  )
}
