interface ErroProdutosProps {
  mensagem?: string
  aoTentarNovamente?: () => void
}

export default function ErroProdutos({ 
  mensagem = 'Erro ao carregar produtos. Por favor, tente novamente.', 
  aoTentarNovamente 
}: ErroProdutosProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {/* Ícone de Erro */}
      <div className="mb-6">
        <svg
          className="w-24 h-24 text-red-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      {/* Mensagem de Erro */}
      <h3 className="text-2xl font-bold text-gray-900 mb-2">
        Ops! Algo deu errado
      </h3>
      <p className="text-gray-600 text-center mb-6 max-w-md">
        {mensagem}
      </p>

      {/* Botão Tentar Novamente */}
      {aoTentarNovamente && (
        <button
          onClick={aoTentarNovamente}
          className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
        >
          Tentar Novamente
        </button>
      )}
    </div>
  )
}
