export default function LoadingProdutos() {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-md overflow-hidden animate-pulse"
        >
          {/* Skeleton da Imagem */}
          <div className="h-48 bg-gray-300"></div>

          {/* Skeleton do Conteúdo */}
          <div className="p-4">
            {/* Skeleton do Título */}
            <div className="h-6 bg-gray-300 rounded mb-2"></div>
            <div className="h-6 bg-gray-300 rounded w-3/4 mb-4"></div>

            {/* Skeleton da Descrição */}
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>

            {/* Skeleton do Preço */}
            <div className="flex items-center justify-between mb-3">
              <div className="h-8 bg-gray-300 rounded w-24"></div>
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </div>

            {/* Skeleton do Botão */}
            <div className="h-10 bg-gray-300 rounded"></div>
          </div>
        </div>
      ))}
    </div>
  )
}
