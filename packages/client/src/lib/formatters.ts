// Utilitários de formatação para o Brasil

/**
 * Formata um número como moeda brasileira (BRL)
 * @param valor - Valor numérico a ser formatado
 * @returns String formatada como R$ X.XXX,XX
 */
export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/**
 * Formata uma data para o padrão brasileiro
 * @param data - Data a ser formatada
 * @param incluirHora - Se deve incluir a hora
 * @returns String formatada como DD/MM/AAAA ou DD/MM/AAAA HH:MM
 */
export function formatarData(data: Date | string, incluirHora: boolean = false): string {
  const dataObj = typeof data === 'string' ? new Date(data) : data
  
  const opcoes: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'America/Sao_Paulo',
  }
  
  if (incluirHora) {
    opcoes.hour = '2-digit'
    opcoes.minute = '2-digit'
  }
  
  return dataObj.toLocaleString('pt-BR', opcoes)
}

/**
 * Formata um CPF
 * @param cpf - CPF sem formatação
 * @returns CPF formatado como XXX.XXX.XXX-XX
 */
export function formatarCPF(cpf: string): string {
  const apenasNumeros = cpf.replace(/\D/g, '')
  
  if (apenasNumeros.length !== 11) {
    return cpf
  }
  
  return apenasNumeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

/**
 * Formata um telefone brasileiro
 * @param telefone - Telefone sem formatação
 * @returns Telefone formatado como (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
 */
export function formatarTelefone(telefone: string): string {
  const apenasNumeros = telefone.replace(/\D/g, '')
  
  if (apenasNumeros.length === 11) {
    // Celular: (XX) XXXXX-XXXX
    return apenasNumeros.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3')
  } else if (apenasNumeros.length === 10) {
    // Fixo: (XX) XXXX-XXXX
    return apenasNumeros.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3')
  }
  
  return telefone
}

/**
 * Formata um CEP
 * @param cep - CEP sem formatação
 * @returns CEP formatado como XXXXX-XXX
 */
export function formatarCEP(cep: string): string {
  const apenasNumeros = cep.replace(/\D/g, '')
  
  if (apenasNumeros.length !== 8) {
    return cep
  }
  
  return apenasNumeros.replace(/(\d{5})(\d{3})/, '$1-$2')
}

/**
 * Formata um número como porcentagem
 * @param valor - Valor numérico (0.15 = 15%)
 * @returns String formatada como XX,XX%
 */
export function formatarPorcentagem(valor: number): string {
  return (valor * 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }) + '%'
}

/**
 * Valida um CPF
 * @param cpf - CPF a ser validado
 * @returns true se válido, false caso contrário
 */
export function validarCPF(cpf: string): boolean {
  const apenasNumeros = cpf.replace(/\D/g, '')
  
  if (apenasNumeros.length !== 11) return false
  
  // Verifica se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(apenasNumeros)) return false
  
  // Validação do primeiro dígito verificador
  let soma = 0
  for (let i = 0; i < 9; i++) {
    soma += parseInt(apenasNumeros.charAt(i)) * (10 - i)
  }
  let resto = 11 - (soma % 11)
  let digitoVerificador1 = resto === 10 || resto === 11 ? 0 : resto
  
  if (digitoVerificador1 !== parseInt(apenasNumeros.charAt(9))) return false
  
  // Validação do segundo dígito verificador
  soma = 0
  for (let i = 0; i < 10; i++) {
    soma += parseInt(apenasNumeros.charAt(i)) * (11 - i)
  }
  resto = 11 - (soma % 11)
  let digitoVerificador2 = resto === 10 || resto === 11 ? 0 : resto
  
  return digitoVerificador2 === parseInt(apenasNumeros.charAt(10))
}

/**
 * Valida um CEP
 * @param cep - CEP a ser validado
 * @returns true se válido, false caso contrário
 */
export function validarCEP(cep: string): boolean {
  const apenasNumeros = cep.replace(/\D/g, '')
  return apenasNumeros.length === 8
}

/**
 * Valida um telefone brasileiro
 * @param telefone - Telefone a ser validado
 * @returns true se válido, false caso contrário
 */
export function validarTelefone(telefone: string): boolean {
  const apenasNumeros = telefone.replace(/\D/g, '')
  return apenasNumeros.length === 10 || apenasNumeros.length === 11
}

/**
 * Lista de estados brasileiros
 */
export const ESTADOS_BRASILEIROS = [
  { sigla: 'AC', nome: 'Acre' },
  { sigla: 'AL', nome: 'Alagoas' },
  { sigla: 'AP', nome: 'Amapá' },
  { sigla: 'AM', nome: 'Amazonas' },
  { sigla: 'BA', nome: 'Bahia' },
  { sigla: 'CE', nome: 'Ceará' },
  { sigla: 'DF', nome: 'Distrito Federal' },
  { sigla: 'ES', nome: 'Espírito Santo' },
  { sigla: 'GO', nome: 'Goiás' },
  { sigla: 'MA', nome: 'Maranhão' },
  { sigla: 'MT', nome: 'Mato Grosso' },
  { sigla: 'MS', nome: 'Mato Grosso do Sul' },
  { sigla: 'MG', nome: 'Minas Gerais' },
  { sigla: 'PA', nome: 'Pará' },
  { sigla: 'PB', nome: 'Paraíba' },
  { sigla: 'PR', nome: 'Paraná' },
  { sigla: 'PE', nome: 'Pernambuco' },
  { sigla: 'PI', nome: 'Piauí' },
  { sigla: 'RJ', nome: 'Rio de Janeiro' },
  { sigla: 'RN', nome: 'Rio Grande do Norte' },
  { sigla: 'RS', nome: 'Rio Grande do Sul' },
  { sigla: 'RO', nome: 'Rondônia' },
  { sigla: 'RR', nome: 'Roraima' },
  { sigla: 'SC', nome: 'Santa Catarina' },
  { sigla: 'SP', nome: 'São Paulo' },
  { sigla: 'SE', nome: 'Sergipe' },
  { sigla: 'TO', nome: 'Tocantins' },
]
