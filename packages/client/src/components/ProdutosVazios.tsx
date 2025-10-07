export default function ProdutosVazios() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {/* Ícone */}
      <div className="mb-6">
        <svg
          className="w-24 h-24 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
      </div>

      {/* Mensagem */}
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Nenhum produto encontrado
      </h3>
      <p className="text-gray-600 text-center max-w-md">
        Não encontramos produtos que correspondam aos seus critérios de busca.
        Tente ajustar os filtros ou fazer uma nova busca.
      </p>
    </div>
  )
}
