'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/store/authStore'
import TabelaPedidos from '@/components/admin/TabelaPedidos'
import DetalhesPedido from '@/components/admin/DetalhesPedido'

interface Pedido {
  id: number
  usuario_id: number
  valor_total: number
  status: string
  endereco_entrega: string
  cep: string
  cidade: string
  estado: string
  data_criacao: string
  nome_usuario: string
  email: string
  nome_completo: string
  telefone: string
  total_itens: number
}

interface PedidoDetalhado extends Pedido {
  observacoes: string
  data_atualizacao: string
  cpf: string
  itens: any[]
}

export default function AdminPedidosPage() {
  const router = useRouter()
  const { autenticado, ehAdmin, verificarAutenticacao, carregando: authCarregando } = useAuthStore()
  
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [pedidosFiltrados, setPedidosFiltrados] = useState<Pedido[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [pedidoSelecionado, setPedidoSelecionado] = useState<PedidoDetalhado | null>(null)
  const [carregandoDetalhes, setCarregandoDetalhes] = useState(false)
  
  // Filtros
  const [statusFiltro, setStatusFiltro] = useState<string>('')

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
      buscarPedidos()
    }
  }, [autenticado, ehAdmin])

  // Aplicar filtros
  useEffect(() => {
    let resultado = [...pedidos]

    if (statusFiltro) {
      resultado = resultado.filter(p => p.status === statusFiltro)
    }

    setPedidosFiltrados(resultado)
  }, [pedidos, statusFiltro])

  const buscarPedidos = async () => {
    try {
      setCarregando(true)
      setErro(null)

      const response = await fetch('/api/admin/pedidos?limit=100', {
        credentials: 'include'
      })

      if (!response.ok) {
        throw new Error('Erro ao buscar pedidos')
      }

      const data = await response.json()
      setPedidos(data.dados)
    } catch (error) {
      console.error('Erro ao buscar pedidos:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao carregar pedidos')
    } finally {
      setCarregando(false)
    }
  }

  const buscarDetalhesPedido = async (pedido: Pedido) => {
    try {
      setCarregandoDetalhes(true)
      setErro(null)

      const response = await fetch(`/api/admin/pedidos/${pedido.id}`, {
        credentials: 'include'
      })

      if (!response.ok) {
        throw new Error('Erro ao buscar detalhes do pedido')
      }

      const data = await response.json()
      setPedidoSelecionado(data.dados)
    } catch (error) {
      console.error('Erro ao buscar detalhes:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao carregar detalhes')
    } finally {
      setCarregandoDetalhes(false)
    }
  }

  const handleAtualizarStatus = async (pedidoId: number, novoStatus: string) => {
    try {
      setErro(null)

      const response = await fetch(`/api/admin/pedidos/${pedidoId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ status: novoStatus })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.mensagem || 'Erro ao atualizar status')
      }

      // Atualizar lista e detalhes
      await buscarPedidos()
      if (pedidoSelecionado) {
        await buscarDetalhesPedido({ ...pedidoSelecionado, id: pedidoId } as Pedido)
      }

      alert(data.mensagem || 'Status atualizado com sucesso!')
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
      setErro(error instanceof Error ? error.message : 'Erro ao atualizar status')
      throw error
    }
  }

  const handleFecharDetalhes = () => {
    setPedidoSelecionado(null)
  }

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
          <Link href="/admin" className="text-primary-600 hover:text-primary-700 font-medium mb-2 inline-block">
            ← Voltar ao Dashboard
          </Link>
          <h1 className="text-4xl font-bold text-gray-900">Gerenciar Pedidos</h1>
        </div>

        {/* Erro Global */}
        {erro && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{erro}</p>
          </div>
        )}

        {/* Estatísticas Rápidas */}
        <div className="grid md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-md p-4">
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold text-gray-900">{pedidos.length}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg shadow-md p-4">
            <p className="text-sm text-yellow-800">Pendentes</p>
            <p className="text-2xl font-bold text-yellow-900">
              {pedidos.filter(p => p.status === 'pendente').length}
            </p>
          </div>
          <div className="bg-blue-50 rounded-lg shadow-md p-4">
            <p className="text-sm text-blue-800">Processando</p>
            <p className="text-2xl font-bold text-blue-900">
              {pedidos.filter(p => p.status === 'processando').length}
            </p>
          </div>
          <div className="bg-purple-50 rounded-lg shadow-md p-4">
            <p className="text-sm text-purple-800">Enviados</p>
            <p className="text-2xl font-bold text-purple-900">
              {pedidos.filter(p => p.status === 'enviado').length}
            </p>
          </div>
          <div className="bg-green-50 rounded-lg shadow-md p-4">
            <p className="text-sm text-green-800">Entregues</p>
            <p className="text-2xl font-bold text-green-900">
              {pedidos.filter(p => p.status === 'entregue').length}
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h2>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={statusFiltro}
                onChange={(e) => setStatusFiltro(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Todos os Status</option>
                <option value="pendente">Pendente</option>
                <option value="processando">Processando</option>
                <option value="enviado">Enviado</option>
                <option value="entregue">Entregue</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          {statusFiltro && (
            <button
              onClick={() => setStatusFiltro('')}
              className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
            >
              ✕ Limpar filtros
            </button>
          )}
        </div>

        {/* Tabela */}
        {carregando ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando pedidos...</p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-600">
              Mostrando {pedidosFiltrados.length} de {pedidos.length} pedidos
            </div>
            <TabelaPedidos
              pedidos={pedidosFiltrados}
              aoVerDetalhes={buscarDetalhesPedido}
            />
          </>
        )}

        {/* Modal de Detalhes */}
        {pedidoSelecionado && (
          <DetalhesPedido
            pedido={pedidoSelecionado}
            aoFechar={handleFecharDetalhes}
            aoAtualizarStatus={handleAtualizarStatus}
            carregando={carregandoDetalhes}
          />
        )}
      </div>
    </main>
  )
}
