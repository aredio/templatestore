import Link from 'next/link'

export default function SobrePage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/" className="text-primary-600 hover:text-primary-700">
            ← Voltar para Início
          </Link>
        </div>

        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Sobre Nós</h1>
          
          <div className="prose prose-lg">
            <p className="text-gray-700 mb-4">
              Bem-vindo à nossa loja! Somos dedicados a fornecer os melhores
              produtos e a melhor experiência de compra possível.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Nossa Missão</h2>
            <p className="text-gray-700 mb-4">
              Nossa missão é tornar as compras online fáceis, seguras e agradáveis para todos.
              Selecionamos cuidadosamente nossos produtos para garantir qualidade e valor.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Por Que Escolher Nossa Loja?</h2>
            <ul className="list-disc list-inside text-gray-700 mb-4 space-y-2">
              <li>Ampla seleção de produtos de alta qualidade</li>
              <li>Preços competitivos e descontos regulares</li>
              <li>Entrega rápida e confiável</li>
              <li>Processamento de pagamento seguro</li>
              <li>Excelente atendimento ao cliente</li>
              <li>Devoluções e reembolsos fáceis</li>
              <li>Suporte em português</li>
            </ul>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Atendimento ao Cliente</h2>
            <p className="text-gray-700 mb-4">
              Nossa equipe está sempre pronta para ajudar você com qualquer dúvida ou problema.
              Oferecemos suporte completo em português brasileiro.
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Entre em Contato</h2>
            <p className="text-gray-700 mb-2">
              Tem dúvidas? Adoraríamos ouvir você!
            </p>
            <p className="text-gray-700">
              <strong>E-mail:</strong>{' '}
              <a href="mailto:contato@loja.com.br" className="text-primary-600 hover:text-primary-700">
                contato@loja.com.br
              </a>
            </p>
            <p className="text-gray-700">
              <strong>Telefone:</strong>{' '}
              <a href="tel:+5511999999999" className="text-primary-600 hover:text-primary-700">
                (11) 99999-9999
              </a>
            </p>
            <p className="text-gray-700">
              <strong>WhatsApp:</strong>{' '}
              <a href="https://wa.me/5511999999999" className="text-primary-600 hover:text-primary-700" target="_blank" rel="noopener noreferrer">
                (11) 99999-9999
              </a>
            </p>

            <h2 className="text-2xl font-semibold text-gray-900 mt-8 mb-4">Horário de Atendimento</h2>
            <p className="text-gray-700">
              Segunda a Sexta: 9h às 18h<br />
              Sábado: 9h às 13h<br />
              Domingo e Feriados: Fechado
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
