'use client'

import { useState, FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { formatarCPF, formatarTelefone, validarCPF } from '@/lib/formatters'

export default function RegistroPage() {
  const router = useRouter()
  const { registrar, carregando, erro: erroStore } = useAuthStore()
  
  const [formData, setFormData] = useState({
    nome_usuario: '',
    email: '',
    senha: '',
    confirmarSenha: '',
    nome_completo: '',
    telefone: '',
    cpf: ''
  })
  
  const [erros, setErros] = useState<Record<string, string>>({})
  const [mostrarSenha, setMostrarSenha] = useState(false)

  const validarFormulario = (): boolean => {
    const novosErros: Record<string, string> = {}

    if (!formData.nome_usuario || formData.nome_usuario.length < 3) {
      novosErros.nome_usuario = 'Nome de usuário deve ter pelo menos 3 caracteres'
    }

    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      novosErros.email = 'Email inválido'
    }

    if (!formData.senha || formData.senha.length < 6) {
      novosErros.senha = 'Senha deve ter pelo menos 6 caracteres'
    }

    if (formData.senha !== formData.confirmarSenha) {
      novosErros.confirmarSenha = 'As senhas não coincidem'
    }

    if (formData.cpf && !validarCPF(formData.cpf)) {
      novosErros.cpf = 'CPF inválido'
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
      await registrar({
        nome_usuario: formData.nome_usuario,
        email: formData.email,
        senha: formData.senha,
        nome_completo: formData.nome_completo || undefined,
        telefone: formData.telefone || undefined,
        cpf: formData.cpf || undefined
      })

      // Redirecionar para home após registro bem-sucedido
      router.push('/')
    } catch (error) {
      // Erro já está no store
      console.error('Erro ao registrar:', error)
    }
  }

  const handleChange = (campo: string, valor: string) => {
    setFormData(prev => ({ ...prev, [campo]: valor }))
    // Limpar erro do campo ao digitar
    if (erros[campo]) {
      setErros(prev => ({ ...prev, [campo]: '' }))
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        {/* Card */}
        <div className="bg-white rounded-lg shadow-md p-8">
          {/* Cabeçalho */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Criar Conta</h1>
            <p className="text-gray-600">Preencha os dados para se registrar</p>
          </div>

          {/* Erro Geral */}
          {erroStore && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 text-sm">{erroStore}</p>
            </div>
          )}

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nome de Usuário */}
            <div>
              <label htmlFor="nome_usuario" className="block text-sm font-medium text-gray-700 mb-1">
                Nome de Usuário *
              </label>
              <input
                type="text"
                id="nome_usuario"
                value={formData.nome_usuario}
                onChange={(e) => handleChange('nome_usuario', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  erros.nome_usuario ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="seu_usuario"
              />
              {erros.nome_usuario && (
                <p className="text-red-600 text-sm mt-1">{erros.nome_usuario}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email *
              </label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  erros.email ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="seu@email.com.br"
              />
              {erros.email && (
                <p className="text-red-600 text-sm mt-1">{erros.email}</p>
              )}
            </div>

            {/* Senha */}
            <div>
              <label htmlFor="senha" className="block text-sm font-medium text-gray-700 mb-1">
                Senha *
              </label>
              <div className="relative">
                <input
                  type={mostrarSenha ? 'text' : 'password'}
                  id="senha"
                  value={formData.senha}
                  onChange={(e) => handleChange('senha', e.target.value)}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    erros.senha ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {mostrarSenha ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {erros.senha && (
                <p className="text-red-600 text-sm mt-1">{erros.senha}</p>
              )}
            </div>

            {/* Confirmar Senha */}
            <div>
              <label htmlFor="confirmarSenha" className="block text-sm font-medium text-gray-700 mb-1">
                Confirmar Senha *
              </label>
              <input
                type={mostrarSenha ? 'text' : 'password'}
                id="confirmarSenha"
                value={formData.confirmarSenha}
                onChange={(e) => handleChange('confirmarSenha', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  erros.confirmarSenha ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Digite a senha novamente"
              />
              {erros.confirmarSenha && (
                <p className="text-red-600 text-sm mt-1">{erros.confirmarSenha}</p>
              )}
            </div>

            {/* Campos Opcionais */}
            <div className="border-t pt-4 mt-6">
              <p className="text-sm text-gray-600 mb-4">Informações adicionais (opcional)</p>

              {/* Nome Completo */}
              <div className="mb-4">
                <label htmlFor="nome_completo" className="block text-sm font-medium text-gray-700 mb-1">
                  Nome Completo
                </label>
                <input
                  type="text"
                  id="nome_completo"
                  value={formData.nome_completo}
                  onChange={(e) => handleChange('nome_completo', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="João da Silva"
                />
              </div>

              {/* Telefone */}
              <div className="mb-4">
                <label htmlFor="telefone" className="block text-sm font-medium text-gray-700 mb-1">
                  Telefone
                </label>
                <input
                  type="tel"
                  id="telefone"
                  value={formData.telefone}
                  onChange={(e) => handleChange('telefone', formatarTelefone(e.target.value))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="(11) 99999-9999"
                />
              </div>

              {/* CPF */}
              <div>
                <label htmlFor="cpf" className="block text-sm font-medium text-gray-700 mb-1">
                  CPF
                </label>
                <input
                  type="text"
                  id="cpf"
                  value={formData.cpf}
                  onChange={(e) => handleChange('cpf', formatarCPF(e.target.value))}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                    erros.cpf ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="000.000.000-00"
                />
                {erros.cpf && (
                  <p className="text-red-600 text-sm mt-1">{erros.cpf}</p>
                )}
              </div>
            </div>

            {/* Botão Submit */}
            <button
              type="submit"
              disabled={carregando}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {carregando ? 'Registrando...' : 'Criar Conta'}
            </button>
          </form>

          {/* Link para Login */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Já tem uma conta?{' '}
              <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Fazer Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
