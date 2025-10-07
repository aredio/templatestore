'use client'

import { useEffect } from 'react'
import { useCarrinhoStore } from '@/store/carrinhoStore'
import ItemCarrinho from './ItemCarrinho'
import { formatarMoeda } from '@/lib/formatters'

export default function Carrinho() {
  const {
    itens,
    resumo,
    carregando,
    erro,
    buscarCarrinho,
    atualizarQuantidade,
    removerItem,
    limparCarrinho
  } = useCarrinhoStore()

  useEffect(() => {
    buscarCarrinho()
  }, [buscarCarrinho])

  if (carregando && itens.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando carrinho...</p>
        </div>
      </div>
    )
  }

  if (erro) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <svg className="w-12 h-12 text-red-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-lg font-semibold text-red-900 mb-2">Erro ao carregar carrinho</h3>
        <p className="text-red-700 mb-4">{erro}</p>
        <button
          onClick={() => buscarCarrinho()}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Tentar Novamente
        </button>
      </div>
    )
  }

  if (itens.length === 0) {
    return (
      <div className="text-center py-12">
        <svg className="w-24 h-24 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Seu carrinho está vazio</h3>
        <p className="text-gray-600 mb-6">Adicione produtos para começar suas compras!</p>
        <a
          href="/produtos"
          className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
        >
          Ver Produtos
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">
          Meu Carrinho ({resumo.total_itens} {resumo.total_itens === 1 ? 'item' : 'itens'})
        </h2>
        <button
          onClick={() => {
            if (confirm('Deseja realmente limpar todo o carrinho?')) {
              limparCarrinho()
            }
          }}
          className="text-red-600 hover:text-red-700 font-medium"
        >
          Limpar Carrinho
        </button>
      </div>

      {/* Lista de Itens */}
      <div className="space-y-4">
        {itens.map((item) => (
          <ItemCarrinho
            key={item.id}
            item={item}
            aoAtualizarQuantidade={atualizarQuantidade}
            aoRemover={removerItem}
          />
        ))}
      </div>

      {/* Resumo do Carrinho */}
      <div className="bg-gray-50 rounded-lg p-6 space-y-3">
        <div className="flex justify-between text-gray-700">
          <span>Subtotal ({resumo.total_quantidade} {resumo.total_quantidade === 1 ? 'item' : 'itens'}):</span>
          <span className="font-medium">{formatarMoeda(parseFloat(resumo.valor_total))}</span>
        </div>
        
        <div className="flex justify-between text-gray-700">
          <span>Frete:</span>
          <span className="font-medium text-green-600">A calcular</span>
        </div>

        <div className="border-t border-gray-300 pt-3">
          <div className="flex justify-between items-center">
            <span className="text-xl font-bold text-gray-900">Total:</span>
            <span className="text-2xl font-bold text-primary-600">
              {formatarMoeda(parseFloat(resumo.valor_total))}
            </span>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="space-y-3 pt-4">
          <button className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-semibold transition-colors">
            Finalizar Compra
          </button>
          <a
            href="/produtos"
            className="block w-full text-center bg-white hover:bg-gray-50 text-gray-900 py-3 rounded-lg font-semibold border-2 border-gray-300 transition-colors"
          >
            Continuar Comprando
          </a>
        </div>
      </div>
    </div>
  )
}
