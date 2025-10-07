import { useState } from 'react'
import Image from 'next/image'
import { formatarMoeda, formatarData } from '@/lib/formatters'

interface ItemPedido {
  id: number
  quantidade: number
  preco_unitario: number
  produto_id: number
  produto_nome: string
  produto_descricao: string
  produto_imagem: string
  produto_categoria: string
  subtotal: string
}

interface PedidoDetalhado {
  id: number
  usuario_id: number
  valor_total: number
  status: string
  endereco_entrega: string
  cep: string
  cidade: string
  estado: string
  observacoes: string
  data_criacao: string
  data_atualizacao: string
  nome_usuario: string
  email: string
  nome_completo: string
  telefone: string
  cpf: string
  itens: ItemPedido[]
}

interface DetalhesPedidoProps {
  pedido: PedidoDetalhado | null
  aoFechar: () => void
  aoAtualizarStatus: (pedidoId: number, novoStatus: string) => Promise<void>
  carregando?: boolean
}

const STATUS_OPTIONS = [
  { value: 'pendente', label: 'Pendente', color: 'yellow' },
  { value: 'processando', label: 'Processando', color: 'blue' },
  { value: 'enviado', label: 'Enviado', color: 'purple' },
  { value: 'entregue', label: 'Entregue', color: 'green' },
  { value: 'cancelado', label: 'Cancelado', color: 'red' }
]

export default function DetalhesPedido({ pedido, aoFechar, aoAtualizarStatus, carregando }: DetalhesPedidoProps) {
  const [statusSelecionado, setStatusSelecionado] = useState(pedido?.status || '')
  const [atualizando, setAtualizando] = useState(false)

  if (!pedido) return null

  const handleAtualizarStatus = async () => {
    if (statusSelecionado === pedido.status) {
      alert('Selecione um status diferente')
      return
    }

    if (!confirm(`Deseja realmente alterar o status para "${STATUS_OPTIONS.find(s => s.value === statusSelecionado)?.label}"?`)) {
      return
    }

    setAtualizando(true)
    try {
      await aoAtualizarStatus(pedido.id, statusSelecionado)
    } catch (error) {
      console.error('Erro ao atualizar status:', error)
    } finally {
      setAtualizando(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Pedido #{pedido.id}</h2>
          <button
            onClick={aoFechar}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Status e Atualização */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Atualizar Status</h3>
            <div className="flex gap-4">
              <select
                value={statusSelecionado}
                onChange={(e) => setStatusSelecionado(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                {STATUS_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                onClick={handleAtualizarStatus}
                disabled={atualizando || statusSelecionado === pedido.status}
                className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {atualizando ? 'Atualizando...' : 'Atualizar Status'}
              </button>
            </div>
          </div>

          {/* Informações do Cliente */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Informações do Cliente</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Nome</p>
                <p className="font-medium">{pedido.nome_completo || pedido.nome_usuario}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{pedido.email}</p>
              </div>
              {pedido.telefone && (
                <div>
                  <p className="text-sm text-gray-500">Telefone</p>
                  <p className="font-medium">{pedido.telefone}</p>
                </div>
              )}
              {pedido.cpf && (
                <div>
                  <p className="text-sm text-gray-500">CPF</p>
                  <p className="font-medium">{pedido.cpf}</p>
                </div>
              )}
            </div>
          </div>

          {/* Endereço de Entrega */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Endereço de Entrega</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="font-medium">{pedido.endereco_entrega}</p>
              <p className="text-gray-600">{pedido.cidade} - {pedido.estado}</p>
              <p className="text-gray-600">CEP: {pedido.cep}</p>
              {pedido.observacoes && (
                <div className="mt-2 pt-2 border-t border-gray-200">
                  <p className="text-sm text-gray-500">Observações:</p>
                  <p className="text-gray-700">{pedido.observacoes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Itens do Pedido */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Itens do Pedido</h3>
            <div className="space-y-3">
              {pedido.itens.map((item) => (
                <div key={item.id} className="flex gap-4 bg-gray-50 rounded-lg p-4">
                  <div className="w-16 h-16 flex-shrink-0 bg-gray-200 rounded relative">
                    {item.produto_imagem ? (
                      <Image
                        src={item.produto_imagem}
                        alt={item.produto_nome}
                        fill
                        className="object-cover rounded"
                        sizes="64px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.produto_nome}</h4>
                    <p className="text-sm text-gray-600">{item.produto_categoria}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-sm text-gray-600">
                        Quantidade: <span className="font-medium">{item.quantidade}</span>
                      </span>
                      <span className="text-sm text-gray-600">
                        Preço unitário: <span className="font-medium">{formatarMoeda(item.preco_unitario)}</span>
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-primary-600">
                      {formatarMoeda(parseFloat(item.subtotal))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Resumo do Pedido */}
          <div className="border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">{formatarMoeda(pedido.valor_total)}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Frete:</span>
              <span className="font-medium text-green-600">Grátis</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-200">
              <span className="text-xl font-bold text-gray-900">Total:</span>
              <span className="text-2xl font-bold text-primary-600">{formatarMoeda(pedido.valor_total)}</span>
            </div>
          </div>

          {/* Datas */}
          <div className="text-sm text-gray-500 space-y-1">
            <p>Criado em: {formatarData(pedido.data_criacao, true)}</p>
            <p>Última atualização: {formatarData(pedido.data_atualizacao, true)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
