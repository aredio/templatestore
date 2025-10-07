import { useState, useEffect, FormEvent } from 'react'

interface Produto {
  id?: number
  nome: string
  descricao: string
  preco: number
  url_imagem: string
  quantidade_estoque: number
  categoria: string
  ativo: boolean
}

interface FormularioProdutoProps {
  produto?: Produto | null
  aoSalvar: (produto: Omit<Produto, 'id'>) => Promise<void>
  aoCancelar: () => void
  carregando?: boolean
}

export default function FormularioProduto({ produto, aoSalvar, aoCancelar, carregando }: FormularioProdutoProps) {
  const [formData, setFormData] = useState<Omit<Produto, 'id'>>({
    nome: '',
    descricao: '',
    preco: 0,
    url_imagem: '',
    quantidade_estoque: 0,
    categoria: '',
    ativo: true
  })

  const [erros, setErros] = useState<Record<string, string>>({})

  useEffect(() => {
    if (produto) {
      setFormData({
        nome: produto.nome,
        descricao: produto.descricao,
        preco: produto.preco,
        url_imagem: produto.url_imagem,
        quantidade_estoque: produto.quantidade_estoque,
        categoria: produto.categoria,
        ativo: produto.ativo
      })
    }
  }, [produto])

  const validarFormulario = (): boolean => {
    const novosErros: Record<string, string> = {}

    if (!formData.nome.trim()) {
      novosErros.nome = 'Nome é obrigatório'
    }

    if (formData.preco <= 0) {
      novosErros.preco = 'Preço deve ser maior que zero'
    }

    if (formData.quantidade_estoque < 0) {
      novosErros.quantidade_estoque = 'Estoque não pode ser negativo'
    }

    setErros(novosErros)
    return Object.keys(novosErros).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    if (!validarFormulario()) {
      return
    }

    try {
      await aoSalvar(formData)
    } catch (error) {
      console.error('Erro ao salvar produto:', error)
    }
  }

  const handleChange = (campo: keyof Omit<Produto, 'id'>, valor: any) => {
    setFormData(prev => ({ ...prev, [campo]: valor }))
    if (erros[campo]) {
      setErros(prev => ({ ...prev, [campo]: '' }))
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {produto ? 'Editar Produto' : 'Novo Produto'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Nome */}
        <div>
          <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">
            Nome do Produto *
          </label>
          <input
            type="text"
            id="nome"
            value={formData.nome}
            onChange={(e) => handleChange('nome', e.target.value)}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
              erros.nome ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ex: Notebook Dell Inspiron"
          />
          {erros.nome && (
            <p className="text-red-600 text-sm mt-1">{erros.nome}</p>
          )}
        </div>

        {/* Descrição */}
        <div>
          <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-1">
            Descrição
          </label>
          <textarea
            id="descricao"
            value={formData.descricao}
            onChange={(e) => handleChange('descricao', e.target.value)}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Descrição detalhada do produto..."
          />
        </div>

        {/* Preço e Estoque */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="preco" className="block text-sm font-medium text-gray-700 mb-1">
              Preço (R$) *
            </label>
            <input
              type="number"
              id="preco"
              value={formData.preco}
              onChange={(e) => handleChange('preco', parseFloat(e.target.value) || 0)}
              step="0.01"
              min="0"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                erros.preco ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="0.00"
            />
            {erros.preco && (
              <p className="text-red-600 text-sm mt-1">{erros.preco}</p>
            )}
          </div>

          <div>
            <label htmlFor="quantidade_estoque" className="block text-sm font-medium text-gray-700 mb-1">
              Quantidade em Estoque *
            </label>
            <input
              type="number"
              id="quantidade_estoque"
              value={formData.quantidade_estoque}
              onChange={(e) => handleChange('quantidade_estoque', parseInt(e.target.value) || 0)}
              min="0"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                erros.quantidade_estoque ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="0"
            />
            {erros.quantidade_estoque && (
              <p className="text-red-600 text-sm mt-1">{erros.quantidade_estoque}</p>
            )}
          </div>
        </div>

        {/* Categoria */}
        <div>
          <label htmlFor="categoria" className="block text-sm font-medium text-gray-700 mb-1">
            Categoria
          </label>
          <select
            id="categoria"
            value={formData.categoria}
            onChange={(e) => handleChange('categoria', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Selecione uma categoria</option>
            <option value="Eletrônicos">Eletrônicos</option>
            <option value="Periféricos">Periféricos</option>
            <option value="Hardware">Hardware</option>
            <option value="Armazenamento">Armazenamento</option>
            <option value="Áudio">Áudio</option>
            <option value="Moda">Moda</option>
            <option value="Casa e Jardim">Casa e Jardim</option>
            <option value="Esportes">Esportes</option>
          </select>
        </div>

        {/* URL da Imagem */}
        <div>
          <label htmlFor="url_imagem" className="block text-sm font-medium text-gray-700 mb-1">
            URL da Imagem
          </label>
          <input
            type="url"
            id="url_imagem"
            value={formData.url_imagem}
            onChange={(e) => handleChange('url_imagem', e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="https://exemplo.com/imagem.jpg"
          />
          {formData.url_imagem && (
            <div className="mt-2">
              <img
                src={formData.url_imagem}
                alt="Preview"
                className="h-32 w-32 object-cover rounded border border-gray-300"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none'
                }}
              />
            </div>
          )}
        </div>

        {/* Status Ativo */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="ativo"
            checked={formData.ativo}
            onChange={(e) => handleChange('ativo', e.target.checked)}
            className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
          />
          <label htmlFor="ativo" className="ml-2 block text-sm text-gray-700">
            Produto ativo (visível na loja)
          </label>
        </div>

        {/* Botões */}
        <div className="flex gap-4 pt-4 border-t">
          <button
            type="submit"
            disabled={carregando}
            className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {carregando ? 'Salvando...' : produto ? 'Atualizar Produto' : 'Criar Produto'}
          </button>
          <button
            type="button"
            onClick={aoCancelar}
            disabled={carregando}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
