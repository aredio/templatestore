import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">
            Bem-vindo à Nossa Loja
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Sua loja completa para produtos incríveis
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/produtos"
              className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
            >
              Ver Produtos
            </Link>
            <Link
              href="/sobre"
              className="bg-white hover:bg-gray-50 text-gray-900 font-semibold py-3 px-8 rounded-lg border-2 border-gray-300 transition-colors"
            >
              Saiba Mais
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-primary-600 text-4xl mb-4">🚚</div>
            <h3 className="text-xl font-semibold mb-2">Entrega Rápida</h3>
            <p className="text-gray-600">
              Receba seus pedidos rapidamente e com segurança na sua porta
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-primary-600 text-4xl mb-4">💳</div>
            <h3 className="text-xl font-semibold mb-2">Pagamento Seguro</h3>
            <p className="text-gray-600">
              Compre com confiança usando nosso sistema de pagamento seguro
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-primary-600 text-4xl mb-4">🎁</div>
            <h3 className="text-xl font-semibold mb-2">Produtos de Qualidade</h3>
            <p className="text-gray-600">
              Descubra uma ampla variedade de produtos de alta qualidade com ótimos preços
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Categorias em Destaque
          </h2>
          <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {['Eletrônicos', 'Moda', 'Casa e Jardim', 'Esportes'].map((category) => (
              <div
                key={category}
                className="bg-white p-8 rounded-lg shadow-md hover:shadow-xl transition-shadow cursor-pointer"
              >
                <h4 className="text-lg font-semibold text-gray-900">{category}</h4>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
