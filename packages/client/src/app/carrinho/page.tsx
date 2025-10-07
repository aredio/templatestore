import Link from 'next/link'
import Carrinho from '@/components/Carrinho'

export const metadata = {
  title: 'Carrinho de Compras - Loja E-commerce',
  description: 'Visualize e gerencie os itens do seu carrinho de compras',
}

export default function CarrinhoPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Navegação */}
        <div className="mb-8">
          <Link href="/" className="text-primary-600 hover:text-primary-700 font-medium">
            ← Voltar para Início
          </Link>
        </div>

        {/* Título */}
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Carrinho de Compras</h1>

        {/* Componente do Carrinho */}
        <div className="max-w-4xl mx-auto">
          <Carrinho />
        </div>
      </div>
    </main>
  )
}
