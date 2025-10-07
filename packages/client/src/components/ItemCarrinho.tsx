import Image from 'next/image'
import { useState } from 'react'
import { ItemCarrinho as ItemCarrinhoType } from '@/store/carrinhoStore'
import { formatarMoeda } from '@/lib/formatters'

interface ItemCarrinhoProps {
  item: ItemCarrinhoType
  aoAtualizarQuantidade: (itemId: number, quantidade: number) => Promise<void>
  aoRemover: (itemId: number) => Promise<void>
}

export default function ItemCarrinho({ item, aoAtualizarQuantidade, aoRemover }: ItemCarrinhoProps) {
  const [atualizando, setAtualizando] = useState(false)
  const [removendo, setRemovendo] = useState(false)

  const handleAtualizarQuantidade = async (novaQuantidade: number) => {
    if (novaQuantidade < 1 || novaQuantidade > item.quantidade_estoque) return
    
    setAtualizando(true)
    try {
      await aoAtualizarQuantidade(item.id, novaQuantidade)
    } catch (error) {
      console.error('Erro ao atualizar quantidade:', error)
    } finally {
      setAtualizando(false)
    }
  }

  const handleRemover = async () => {
    setRemovendo(true)
    try {
      await aoRemover(item.id)
    } catch (error) {
      console.error('Erro ao remover item:', error)
      setRemovendo(false)
    }
  }

  const subtotal = parseFloat(item.subtotal)

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 flex gap-4 ${removendo ? 'opacity-50' : ''}`}>
      {/* Imagem do Produto */}
      <div className="relative w-24 h-24 flex-shrink-0 bg-gray-100 rounded">
        {item.url_imagem ? (
          <Image
            src={item.url_imagem}
            alt={item.nome}
            fill
            className="object-cover rounded"
            sizes="96px"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
      </div>

      {/* Informações do Produto */}
      <div className="flex-grow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-semibold text-gray-900">{item.nome}</h3>
            {item.categoria && (
              <span className="text-xs text-gray-500">{item.categoria}</span>
            )}
          </div>
          <button
            onClick={handleRemover}
            disabled={removendo}
            className="text-red-600 hover:text-red-700 p-1"
            title="Remover item"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-3">{formatarMoeda(item.preco_unitario)} cada</p>

        {/* Controles de Quantidade e Subtotal */}
        <div className="flex items-center justify-between">
          {/* Controle de Quantidade */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAtualizarQuantidade(item.quantidade - 1)}
              disabled={atualizando || item.quantidade <= 1}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              −
            </button>
            <span className="w-12 text-center font-medium">
              {atualizando ? '...' : item.quantidade}
            </span>
            <button
              onClick={() => handleAtualizarQuantidade(item.quantidade + 1)}
              disabled={atualizando || item.quantidade >= item.quantidade_estoque}
              className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              +
            </button>
          </div>

          {/* Subtotal */}
          <div className="text-right">
            <p className="text-lg font-bold text-primary-600">
              {formatarMoeda(subtotal)}
            </p>
            {item.quantidade_estoque < 10 && (
              <p className="text-xs text-yellow-600">
                Apenas {item.quantidade_estoque} em estoque
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
