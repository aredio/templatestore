'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useCarrinhoStore } from '@/store/carrinhoStore'

export default function IconeCarrinho() {
  const { resumo, buscarCarrinho } = useCarrinhoStore()

  useEffect(() => {
    buscarCarrinho()
  }, [buscarCarrinho])

  const totalItens = resumo.total_itens

  return (
    <Link
      href="/carrinho"
      className="relative inline-flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
    >
      {/* Ícone do Carrinho */}
      <svg
        className="w-6 h-6 text-gray-700"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>

      {/* Badge com quantidade */}
      {totalItens > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {totalItens > 9 ? '9+' : totalItens}
        </span>
      )}

      {/* Texto (opcional, esconder em mobile) */}
      <span className="hidden md:inline text-gray-700 font-medium">
        Carrinho
      </span>
    </Link>
  )
}
