import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface Usuario {
  id: number
  nome_usuario: string
  email: string
  nome_completo?: string
  telefone?: string
  cpf?: string
  role: string
  data_criacao: string
}

interface AuthState {
  // Estado
  usuario: Usuario | null
  autenticado: boolean
  carregando: boolean
  erro: string | null
  
  // Ações
  setUsuario: (usuario: Usuario | null) => void
  setAutenticado: (autenticado: boolean) => void
  setCarregando: (carregando: boolean) => void
  setErro: (erro: string | null) => void
  
  // Operações de autenticação
  registrar: (dados: {
    nome_usuario: string
    email: string
    senha: string
    nome_completo?: string
    telefone?: string
    cpf?: string
  }) => Promise<void>
  login: (email: string, senha: string) => Promise<void>
  logout: () => Promise<void>
  verificarAutenticacao: () => Promise<void>
  atualizarPerfil: (dados: {
    nome_completo?: string
    telefone?: string
  }) => Promise<void>
  
  // Utilitários
  ehAdmin: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Estado inicial
      usuario: null,
      autenticado: false,
      carregando: false,
      erro: null,

      // Setters
      setUsuario: (usuario) => set({ usuario, autenticado: !!usuario }),
      setAutenticado: (autenticado) => set({ autenticado }),
      setCarregando: (carregando) => set({ carregando }),
      setErro: (erro) => set({ erro }),

      // Registrar novo usuário
      registrar: async (dados) => {
        try {
          set({ carregando: true, erro: null })

          const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            credentials: 'include', // Incluir cookies
            body: JSON.stringify(dados)
          })

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.mensagem || 'Erro ao registrar')
          }

          set({
            usuario: data.dados,
            autenticado: true,
            erro: null
          })
        } catch (error) {
          const mensagem = error instanceof Error ? error.message : 'Erro ao registrar'
          set({ erro: mensagem })
          throw error
        } finally {
          set({ carregando: false })
        }
      },

      // Fazer login
      login: async (email, senha) => {
        try {
          set({ carregando: true, erro: null })

          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            credentials: 'include', // Incluir cookies
            body: JSON.stringify({ email, senha })
          })

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.mensagem || 'Erro ao fazer login')
          }

          set({
            usuario: data.dados,
            autenticado: true,
            erro: null
          })
        } catch (error) {
          const mensagem = error instanceof Error ? error.message : 'Erro ao fazer login'
          set({ erro: mensagem })
          throw error
        } finally {
          set({ carregando: false })
        }
      },

      // Fazer logout
      logout: async () => {
        try {
          set({ carregando: true })

          await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
          })

          set({
            usuario: null,
            autenticado: false,
            erro: null
          })
        } catch (error) {
          console.error('Erro ao fazer logout:', error)
        } finally {
          set({ carregando: false })
        }
      },

      // Verificar se está autenticado
      verificarAutenticacao: async () => {
        try {
          set({ carregando: true })

          const response = await fetch('/api/auth/me', {
            credentials: 'include'
          })

          if (response.ok) {
            const data = await response.json()
            set({
              usuario: data.dados,
              autenticado: true
            })
          } else {
            set({
              usuario: null,
              autenticado: false
            })
          }
        } catch (error) {
          console.error('Erro ao verificar autenticação:', error)
          set({
            usuario: null,
            autenticado: false
          })
        } finally {
          set({ carregando: false })
        }
      },

      // Atualizar perfil
      atualizarPerfil: async (dados) => {
        try {
          set({ carregando: true, erro: null })

          const response = await fetch('/api/auth/perfil', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(dados)
          })

          const responseData = await response.json()

          if (!response.ok) {
            throw new Error(responseData.mensagem || 'Erro ao atualizar perfil')
          }

          set({
            usuario: responseData.dados,
            erro: null
          })
        } catch (error) {
          const mensagem = error instanceof Error ? error.message : 'Erro ao atualizar perfil'
          set({ erro: mensagem })
          throw error
        } finally {
          set({ carregando: false })
        }
      },

      // Verificar se é admin
      ehAdmin: () => {
        const { usuario } = get()
        return usuario?.role === 'admin'
      }
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Não persistir dados sensíveis, apenas flag de autenticação
        autenticado: state.autenticado
      })
    }
  )
)
