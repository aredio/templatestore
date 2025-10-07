import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface ItemCarrinho {
  id: number
  carrinho_id: number
  produto_id: number
  quantidade: number
  preco_unitario: number
  data_adicionado: string
  nome: string
  descricao: string
  url_imagem: string
  quantidade_estoque: number
  categoria: string
  ativo: boolean
  subtotal: string
}

export interface ResumoCarrinho {
  total_itens: number
  total_quantidade: number
  valor_total: string
}

interface CarrinhoState {
  // Estado
  itens: ItemCarrinho[]
  resumo: ResumoCarrinho
  carregando: boolean
  erro: string | null
  sessaoId: string | null
  carrinhoId: number | null
  
  // Ações
  setItens: (itens: ItemCarrinho[]) => void
  setResumo: (resumo: ResumoCarrinho) => void
  setCarregando: (carregando: boolean) => void
  setErro: (erro: string | null) => void
  setSessaoId: (sessaoId: string) => void
  setCarrinhoId: (carrinhoId: number) => void
  
  // Operações do carrinho
  buscarCarrinho: () => Promise<void>
  adicionarAoCarrinho: (produtoId: number, quantidade: number) => Promise<void>
  atualizarQuantidade: (itemId: number, quantidade: number) => Promise<void>
  removerItem: (itemId: number) => Promise<void>
  limparCarrinho: () => Promise<void>
  
  // Utilitários
  obterQuantidadeTotal: () => number
  obterValorTotal: () => number
}

// Gerar ou recuperar sessão ID
const obterSessaoId = (): string => {
  if (typeof window === 'undefined') return ''
  
  let sessaoId = localStorage.getItem('sessao_id')
  if (!sessaoId) {
    sessaoId = `sessao_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem('sessao_id', sessaoId)
  }
  return sessaoId
}

export const useCarrinhoStore = create<CarrinhoState>()(
  persist(
    (set, get) => ({
      // Estado inicial
      itens: [],
      resumo: {
        total_itens: 0,
        total_quantidade: 0,
        valor_total: '0.00'
      },
      carregando: false,
      erro: null,
      sessaoId: null,
      carrinhoId: null,

      // Setters
      setItens: (itens) => set({ itens }),
      setResumo: (resumo) => set({ resumo }),
      setCarregando: (carregando) => set({ carregando }),
      setErro: (erro) => set({ erro }),
      setSessaoId: (sessaoId) => set({ sessaoId }),
      setCarrinhoId: (carrinhoId) => set({ carrinhoId }),

      // Buscar carrinho do servidor
      buscarCarrinho: async () => {
        try {
          set({ carregando: true, erro: null })
          
          const sessaoId = get().sessaoId || obterSessaoId()
          set({ sessaoId })

          const response = await fetch('/api/carrinho', {
            headers: {
              'x-session-id': sessaoId
            }
          })

          if (!response.ok) {
            throw new Error('Erro ao buscar carrinho')
          }

          const data = await response.json()

          if (data.sucesso) {
            set({
              itens: data.dados.itens,
              resumo: data.dados.resumo,
              carrinhoId: data.dados.carrinho_id,
              sessaoId: data.dados.sessao_id
            })
          }
        } catch (error) {
          console.error('Erro ao buscar carrinho:', error)
          set({ erro: error instanceof Error ? error.message : 'Erro desconhecido' })
        } finally {
          set({ carregando: false })
        }
      },

      // Adicionar produto ao carrinho
      adicionarAoCarrinho: async (produtoId: number, quantidade: number = 1) => {
        try {
          set({ carregando: true, erro: null })
          
          const sessaoId = get().sessaoId || obterSessaoId()
          set({ sessaoId })

          const response = await fetch('/api/carrinho', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-session-id': sessaoId
            },
            body: JSON.stringify({
              produto_id: produtoId,
              quantidade
            })
          })

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.mensagem || 'Erro ao adicionar ao carrinho')
          }

          // Atualizar carrinho após adicionar
          await get().buscarCarrinho()
        } catch (error) {
          console.error('Erro ao adicionar ao carrinho:', error)
          set({ erro: error instanceof Error ? error.message : 'Erro desconhecido' })
          throw error
        } finally {
          set({ carregando: false })
        }
      },

      // Atualizar quantidade de um item
      atualizarQuantidade: async (itemId: number, quantidade: number) => {
        try {
          set({ carregando: true, erro: null })

          const response = await fetch(`/api/carrinho/itens/${itemId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ quantidade })
          })

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.mensagem || 'Erro ao atualizar quantidade')
          }

          // Atualizar carrinho após modificar
          await get().buscarCarrinho()
        } catch (error) {
          console.error('Erro ao atualizar quantidade:', error)
          set({ erro: error instanceof Error ? error.message : 'Erro desconhecido' })
          throw error
        } finally {
          set({ carregando: false })
        }
      },

      // Remover item do carrinho
      removerItem: async (itemId: number) => {
        try {
          set({ carregando: true, erro: null })

          const response = await fetch(`/api/carrinho/itens/${itemId}`, {
            method: 'DELETE'
          })

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.mensagem || 'Erro ao remover item')
          }

          // Atualizar carrinho após remover
          await get().buscarCarrinho()
        } catch (error) {
          console.error('Erro ao remover item:', error)
          set({ erro: error instanceof Error ? error.message : 'Erro desconhecido' })
          throw error
        } finally {
          set({ carregando: false })
        }
      },

      // Limpar todo o carrinho
      limparCarrinho: async () => {
        try {
          set({ carregando: true, erro: null })
          
          const sessaoId = get().sessaoId || obterSessaoId()

          const response = await fetch('/api/carrinho', {
            method: 'DELETE',
            headers: {
              'x-session-id': sessaoId
            }
          })

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.mensagem || 'Erro ao limpar carrinho')
          }

          // Limpar estado local
          set({
            itens: [],
            resumo: {
              total_itens: 0,
              total_quantidade: 0,
              valor_total: '0.00'
            }
          })
        } catch (error) {
          console.error('Erro ao limpar carrinho:', error)
          set({ erro: error instanceof Error ? error.message : 'Erro desconhecido' })
          throw error
        } finally {
          set({ carregando: false })
        }
      },

      // Obter quantidade total de itens
      obterQuantidadeTotal: () => {
        return get().resumo.total_quantidade
      },

      // Obter valor total
      obterValorTotal: () => {
        return parseFloat(get().resumo.valor_total)
      }
    }),
    {
      name: 'carrinho-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sessaoId: state.sessaoId,
        // Não persistir itens, sempre buscar do servidor
      })
    }
  )
)
