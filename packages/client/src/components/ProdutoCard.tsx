'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Produto } from '@/types/produto'
import { formatarMoeda } from '@/lib/formatters'
import { useCarrinhoStore } from '@/store/carrinhoStore'

interface ProdutoCardProps {
  produto: Produto
}

export default function ProdutoCard({ produto }: ProdutoCardProps) {
  const emEstoque = produto.quantidade_estoque > 0
  const estoqueBaixo = produto.quantidade_estoque > 0 && produto.quantidade_estoque < 10
  const [adicionando, setAdicionando] = useState(false)
  const [mensagemSucesso, setMensagemSucesso] = useState(false)
  const adicionarAoCarrinho = useCarrinhoStore(state => state.adicionarAoCarrinho)

  const handleAdicionarAoCarrinho = async () => {
    if (!emEstoque || adicionando) return

    setAdicionando(true)
    try {
      await adicionarAoCarrinho(produto.id, 1)
      setMensagemSucesso(true)
      setTimeout(() => setMensagemSucesso(false), 2000)
    } catch (error) {
      console.error('Erro ao adicionar ao carrinho:', error)
      alert('Erro ao adicionar produto ao carrinho. Tente novamente.')
    } finally {
      setAdicionando(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 flex flex-col h-full">
      {/* Imagem do Produto */}
      <div className="relative h-48 w-full bg-gray-100">
        {produto.url_imagem ? (
          <Image
            src={produto.url_imagem}
            alt={produto.nome}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        
        {/* Badge de Categoria */}
        {produto.categoria && (
          <div className="absolute top-2 left-2">
            <span className="bg-primary-600 text-white text-xs font-semibold px-2 py-1 rounded">
              {produto.categoria}
            </span>
          </div>
        )}

        {/* Badge de Estoque Baixo */}
        {estoqueBaixo && (
          <div className="absolute top-2 right-2">
            <span className="bg-yellow-500 text-white text-xs font-semibold px-2 py-1 rounded">
              Últimas unidades!
            </span>
          </div>
        )}

        {/* Badge de Esgotado */}
        {!emEstoque && (
          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <span className="bg-red-600 text-white text-sm font-bold px-4 py-2 rounded">
              ESGOTADO
            </span>
          </div>
        )}
      </div>

      {/* Informações do Produto */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Nome */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 min-h-[3.5rem]">
          {produto.nome}
        </h3>

        {/* Descrição */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">
          {produto.descricao}
        </p>

        {/* Preço e Estoque */}
        <div className="mt-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl font-bold text-primary-600">
              {formatarMoeda(produto.preco)}
            </span>
            <span className={`text-sm ${emEstoque ? 'text-green-600' : 'text-red-600'}`}>
              {emEstoque ? `${produto.quantidade_estoque} em estoque` : 'Indisponível'}
            </span>
          </div>

          {/* Botão Adicionar ao Carrinho */}
          <button
            onClick={handleAdicionarAoCarrinho}
            disabled={!emEstoque || adicionando}
            className={`w-full font-semibold py-2 px-4 rounded transition-colors relative ${
              emEstoque
                ? mensagemSucesso
                  ? 'bg-green-600 text-white'
                  : 'bg-primary-600 hover:bg-primary-700 text-white'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            } ${adicionando ? 'opacity-75' : ''}`}
          >
            {adicionando ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Adicionando...
              </span>
            ) : mensagemSucesso ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Adicionado!
              </span>
            ) : emEstoque ? (
              'Adicionar ao Carrinho'
            ) : (
              'Produto Esgotado'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
