import { PaginacaoInfo } from '@/types/produto'

interface PaginacaoProps {
  paginacao: PaginacaoInfo
  aoMudarPagina: (pagina: number) => void
}

export default function Paginacao({ paginacao, aoMudarPagina }: PaginacaoProps) {
  const { pagina_atual, total_paginas, tem_anterior, tem_proxima } = paginacao

  // Gerar array de números de página para exibir
  const gerarNumerosPaginas = () => {
    const paginas: (number | string)[] = []
    const maxPaginasVisiveis = 5

    if (total_paginas <= maxPaginasVisiveis) {
      // Se houver poucas páginas, mostrar todas
      for (let i = 1; i <= total_paginas; i++) {
        paginas.push(i)
      }
    } else {
      // Sempre mostrar primeira página
      paginas.push(1)

      // Calcular intervalo de páginas ao redor da página atual
      let inicio = Math.max(2, pagina_atual - 1)
      let fim = Math.min(total_paginas - 1, pagina_atual + 1)

      // Adicionar reticências se necessário
      if (inicio > 2) {
        paginas.push('...')
      }

      // Adicionar páginas do intervalo
      for (let i = inicio; i <= fim; i++) {
        paginas.push(i)
      }

      // Adicionar reticências se necessário
      if (fim < total_paginas - 1) {
        paginas.push('...')
      }

      // Sempre mostrar última página
      if (total_paginas > 1) {
        paginas.push(total_paginas)
      }
    }

    return paginas
  }

  if (total_paginas <= 1) {
    return null
  }

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      {/* Botão Anterior */}
      <button
        onClick={() => aoMudarPagina(pagina_atual - 1)}
        disabled={!tem_anterior}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          tem_anterior
            ? 'bg-white text-primary-600 border border-primary-600 hover:bg-primary-50'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
        }`}
      >
        ← Anterior
      </button>

      {/* Números das Páginas */}
      <div className="flex gap-2">
        {gerarNumerosPaginas().map((numero, index) => {
          if (numero === '...') {
            return (
              <span key={`ellipsis-${index}`} className="px-3 py-2 text-gray-500">
                ...
              </span>
            )
          }

          const numeroPagina = numero as number
          const estaAtiva = numeroPagina === pagina_atual

          return (
            <button
              key={numeroPagina}
              onClick={() => aoMudarPagina(numeroPagina)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                estaAtiva
                  ? 'bg-primary-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {numeroPagina}
            </button>
          )
        })}
      </div>

      {/* Botão Próxima */}
      <button
        onClick={() => aoMudarPagina(pagina_atual + 1)}
        disabled={!tem_proxima}
        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
          tem_proxima
            ? 'bg-white text-primary-600 border border-primary-600 hover:bg-primary-50'
            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
        }`}
      >
        Próxima →
      </button>
    </div>
  )
}
