'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import IconeCarrinho from './IconeCarrinho'
import { useAuthStore } from '@/store/authStore'

export default function Header() {
  const router = useRouter()
  const { usuario, autenticado, logout, verificarAutenticacao } = useAuthStore()
  const [menuAberto, setMenuAberto] = useState(false)

  useEffect(() => {
    verificarAutenticacao()
  }, [verificarAutenticacao])

  const handleLogout = async () => {
    await logout()
    setMenuAberto(false)
    router.push('/')
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">E</span>
            </div>
            <span className="text-xl font-bold text-gray-900">E-commerce</span>
          </Link>

          {/* Navegação */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
              Início
            </Link>
            <Link href="/produtos" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
              Produtos
            </Link>
            <Link href="/sobre" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">
              Sobre
            </Link>
          </nav>

          {/* Ações */}
          <div className="flex items-center gap-4">
            <IconeCarrinho />
            
            {autenticado && usuario ? (
              /* Menu do Usuário */
              <div className="relative">
                <button
                  onClick={() => setMenuAberto(!menuAberto)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">
                      {usuario.nome_usuario.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden md:inline text-gray-700 font-medium">
                    {usuario.nome_usuario}
                  </span>
                  <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {menuAberto && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setMenuAberto(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-20">
                      <div className="px-4 py-2 border-b border-gray-200">
                        <p className="text-sm font-medium text-gray-900">{usuario.nome_usuario}</p>
                        <p className="text-xs text-gray-500">{usuario.email}</p>
                      </div>
                      <Link
                        href="/perfil"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setMenuAberto(false)}
                      >
                        Meu Perfil
                      </Link>
                      <Link
                        href="/meus-pedidos"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setMenuAberto(false)}
                      >
                        Meus Pedidos
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                      >
                        Sair
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Botões de Login/Registro */
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
                >
                  Criar Conta
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
