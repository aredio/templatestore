-- Schema do Banco de Dados E-commerce
-- Script de inicialização PostgreSQL
-- Configurado para Português Brasileiro (pt-BR)

-- Criar o banco de dados (execute separadamente se necessário)
-- CREATE DATABASE ecommerce WITH ENCODING 'UTF8' LC_COLLATE = 'pt_BR.UTF-8' LC_CTYPE = 'pt_BR.UTF-8';
-- \c ecommerce

-- Configurar timezone para Brasil
SET timezone = 'America/Sao_Paulo';

-- Remover tabelas se existirem (para propósitos de desenvolvimento)
DROP TABLE IF EXISTS itens_pedido CASCADE;
DROP TABLE IF EXISTS pedidos CASCADE;
DROP TABLE IF EXISTS produtos CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- ============================================
-- TABELA DE USUÁRIOS
-- ============================================
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome_usuario VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    nome_completo VARCHAR(150),
    telefone VARCHAR(20),
    cpf VARCHAR(14) UNIQUE,
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Restrições
    CONSTRAINT email_formato CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT nome_usuario_tamanho CHECK (LENGTH(nome_usuario) >= 3),
    CONSTRAINT cpf_formato CHECK (cpf ~ '^\d{3}\.\d{3}\.\d{3}-\d{2}$' OR cpf IS NULL)
);

-- Índices para buscas mais rápidas
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_nome_usuario ON usuarios(nome_usuario);
CREATE INDEX idx_usuarios_cpf ON usuarios(cpf);

-- Comentários
COMMENT ON TABLE usuarios IS 'Tabela de usuários do sistema';
COMMENT ON COLUMN usuarios.cpf IS 'CPF no formato XXX.XXX.XXX-XX';

-- ============================================
-- TABELA DE PRODUTOS
-- ============================================
CREATE TABLE produtos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10, 2) NOT NULL,
    url_imagem VARCHAR(255),
    quantidade_estoque INTEGER NOT NULL DEFAULT 0,
    categoria VARCHAR(50),
    ativo BOOLEAN DEFAULT true,
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Restrições
    CONSTRAINT preco_positivo CHECK (preco >= 0),
    CONSTRAINT estoque_nao_negativo CHECK (quantidade_estoque >= 0)
);

-- Índices para buscas de produtos
CREATE INDEX idx_produtos_nome ON produtos(nome);
CREATE INDEX idx_produtos_preco ON produtos(preco);
CREATE INDEX idx_produtos_categoria ON produtos(categoria);
CREATE INDEX idx_produtos_ativo ON produtos(ativo);

-- Comentários
COMMENT ON TABLE produtos IS 'Catálogo de produtos';
COMMENT ON COLUMN produtos.preco IS 'Preço em Reais (BRL)';

-- ============================================
-- TABELA DE PEDIDOS
-- ============================================
CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    valor_total DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pendente',
    endereco_entrega TEXT,
    cep VARCHAR(10),
    cidade VARCHAR(100),
    estado VARCHAR(2),
    observacoes TEXT,
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Chave estrangeira
    CONSTRAINT fk_pedidos_usuario
        FOREIGN KEY (usuario_id) 
        REFERENCES usuarios(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    -- Restrições
    CONSTRAINT valor_total_positivo CHECK (valor_total >= 0),
    CONSTRAINT status_valido CHECK (status IN ('pendente', 'processando', 'enviado', 'entregue', 'cancelado')),
    CONSTRAINT estado_valido CHECK (estado IN ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO') OR estado IS NULL)
);

-- Índices para consultas rápidas
CREATE INDEX idx_pedidos_usuario_id ON pedidos(usuario_id);
CREATE INDEX idx_pedidos_status ON pedidos(status);
CREATE INDEX idx_pedidos_data_criacao ON pedidos(data_criacao DESC);
CREATE INDEX idx_pedidos_estado ON pedidos(estado);

-- Comentários
COMMENT ON TABLE pedidos IS 'Pedidos realizados pelos usuários';
COMMENT ON COLUMN pedidos.cep IS 'CEP no formato XXXXX-XXX';
COMMENT ON COLUMN pedidos.estado IS 'Sigla do estado brasileiro (UF)';

-- ============================================
-- TABELA DE ITENS DO PEDIDO
-- ============================================
CREATE TABLE itens_pedido (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL,
    preco_unitario DECIMAL(10, 2) NOT NULL,
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Chaves estrangeiras
    CONSTRAINT fk_itens_pedido_pedido
        FOREIGN KEY (pedido_id)
        REFERENCES pedidos(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_itens_pedido_produto
        FOREIGN KEY (produto_id)
        REFERENCES produtos(id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    
    -- Restrições
    CONSTRAINT quantidade_positiva CHECK (quantidade > 0),
    CONSTRAINT preco_unitario_positivo CHECK (preco_unitario >= 0)
);

-- Índices para consultas rápidas
CREATE INDEX idx_itens_pedido_pedido_id ON itens_pedido(pedido_id);
CREATE INDEX idx_itens_pedido_produto_id ON itens_pedido(produto_id);

-- Comentários
COMMENT ON TABLE itens_pedido IS 'Itens individuais de cada pedido';

-- ============================================
-- DADOS DE EXEMPLO (Opcional - para testes)
-- ============================================

-- Inserir usuários de exemplo
INSERT INTO usuarios (nome_usuario, email, senha_hash, nome_completo, telefone, cpf) VALUES
    ('joao_silva', 'joao.silva@email.com.br', '$2b$10$abcdefghijklmnopqrstuvwxyz123456', 'João da Silva', '(11) 98765-4321', '123.456.789-00'),
    ('maria_santos', 'maria.santos@email.com.br', '$2b$10$abcdefghijklmnopqrstuvwxyz123456', 'Maria Santos', '(21) 97654-3210', '987.654.321-00'),
    ('pedro_oliveira', 'pedro.oliveira@email.com.br', '$2b$10$abcdefghijklmnopqrstuvwxyz123456', 'Pedro Oliveira', '(11) 96543-2109', '456.789.123-00');

-- Inserir produtos de exemplo
INSERT INTO produtos (nome, descricao, preco, url_imagem, quantidade_estoque, categoria) VALUES
    ('Notebook Dell Inspiron 15"', 'Notebook com processador Intel Core i5, 8GB RAM, 256GB SSD', 2999.90, 'https://exemplo.com/notebook.jpg', 25, 'Eletrônicos'),
    ('Mouse Sem Fio Logitech', 'Mouse ergonômico sem fio com precisão de rastreamento', 89.90, 'https://exemplo.com/mouse.jpg', 150, 'Periféricos'),
    ('Teclado Mecânico RGB', 'Teclado mecânico com iluminação RGB e switches blue', 299.90, 'https://exemplo.com/teclado.jpg', 80, 'Periféricos'),
    ('Monitor LG 27" Full HD', 'Monitor LED 27 polegadas com resolução Full HD', 899.90, 'https://exemplo.com/monitor.jpg', 40, 'Eletrônicos'),
    ('Webcam HD 1080p', 'Webcam com resolução Full HD e microfone embutido', 249.90, 'https://exemplo.com/webcam.jpg', 60, 'Periféricos'),
    ('Headset Gamer', 'Headset com som surround 7.1 e microfone com cancelamento de ruído', 349.90, 'https://exemplo.com/headset.jpg', 45, 'Áudio'),
    ('SSD Kingston 480GB', 'SSD SATA III com velocidade de leitura de 500MB/s', 299.00, 'https://exemplo.com/ssd.jpg', 100, 'Armazenamento'),
    ('Memória RAM 8GB DDR4', 'Memória RAM DDR4 2666MHz para desktop', 189.90, 'https://exemplo.com/ram.jpg', 120, 'Hardware');

-- Inserir pedidos de exemplo
INSERT INTO pedidos (usuario_id, valor_total, status, endereco_entrega, cep, cidade, estado) VALUES
    (1, 3089.80, 'entregue', 'Rua das Flores, 123, Apto 45', '01234-567', 'São Paulo', 'SP'),
    (2, 389.80, 'enviado', 'Av. Brasil, 456', '20000-000', 'Rio de Janeiro', 'RJ'),
    (3, 1199.80, 'pendente', 'Rua Santos Dumont, 789', '30000-000', 'Belo Horizonte', 'MG');

-- Inserir itens dos pedidos
INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES
    (1, 1, 1, 2999.90),
    (1, 2, 1, 89.90),
    (2, 3, 1, 299.90),
    (2, 2, 1, 89.90),
    (3, 4, 1, 899.90),
    (3, 5, 1, 249.90),
    (3, 6, 1, 349.90);

-- ============================================
-- VIEWS (Opcional - para consultas comuns)
-- ============================================

-- View para detalhes dos pedidos com informações do usuário
CREATE OR REPLACE VIEW detalhes_pedidos AS
SELECT 
    p.id AS pedido_id,
    p.usuario_id,
    u.nome_usuario,
    u.email,
    u.nome_completo,
    p.valor_total,
    p.status,
    p.cidade,
    p.estado,
    p.data_criacao AS data_pedido,
    COUNT(ip.id) AS quantidade_itens
FROM pedidos p
JOIN usuarios u ON p.usuario_id = u.id
LEFT JOIN itens_pedido ip ON p.id = ip.pedido_id
GROUP BY p.id, p.usuario_id, u.nome_usuario, u.email, u.nome_completo, p.valor_total, p.status, p.cidade, p.estado, p.data_criacao;

-- View para status do estoque de produtos
CREATE OR REPLACE VIEW estoque_produtos AS
SELECT 
    p.id,
    p.nome,
    p.categoria,
    p.preco,
    p.quantidade_estoque,
    CASE 
        WHEN p.quantidade_estoque = 0 THEN 'Esgotado'
        WHEN p.quantidade_estoque < 10 THEN 'Estoque Baixo'
        ELSE 'Em Estoque'
    END AS status_estoque,
    COALESCE(SUM(ip.quantidade), 0) AS total_vendido,
    COALESCE(SUM(ip.quantidade * ip.preco_unitario), 0) AS receita_total
FROM produtos p
LEFT JOIN itens_pedido ip ON p.id = ip.produto_id
WHERE p.ativo = true
GROUP BY p.id, p.nome, p.categoria, p.preco, p.quantidade_estoque;

-- ============================================
-- FUNÇÕES (Opcional - para lógica de negócio)
-- ============================================

-- Função para atualizar estoque após pedido
CREATE OR REPLACE FUNCTION atualizar_estoque_produto()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE produtos
    SET quantidade_estoque = quantidade_estoque - NEW.quantidade,
        data_atualizacao = CURRENT_TIMESTAMP
    WHERE id = NEW.produto_id;
    
    -- Verificar se há estoque suficiente
    IF (SELECT quantidade_estoque FROM produtos WHERE id = NEW.produto_id) < 0 THEN
        RAISE EXCEPTION 'Estoque insuficiente para o produto ID %', NEW.produto_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar estoque automaticamente quando item de pedido é criado
CREATE TRIGGER trg_atualizar_estoque_ao_pedido
AFTER INSERT ON itens_pedido
FOR EACH ROW
EXECUTE FUNCTION atualizar_estoque_produto();

-- Função para atualizar data_atualizacao automaticamente
CREATE OR REPLACE FUNCTION atualizar_data_modificacao()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_atualizacao = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para atualizar data_atualizacao
CREATE TRIGGER trg_usuarios_data_atualizacao
BEFORE UPDATE ON usuarios
FOR EACH ROW
EXECUTE FUNCTION atualizar_data_modificacao();

CREATE TRIGGER trg_produtos_data_atualizacao
BEFORE UPDATE ON produtos
FOR EACH ROW
EXECUTE FUNCTION atualizar_data_modificacao();

CREATE TRIGGER trg_pedidos_data_atualizacao
BEFORE UPDATE ON pedidos
FOR EACH ROW
EXECUTE FUNCTION atualizar_data_modificacao();

-- ============================================
-- PERMISSÕES (Opcional - para segurança)
-- ============================================

-- Conceder permissões ao usuário da aplicação (descomente e modifique conforme necessário)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_ecommerce;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_ecommerce;

-- ============================================
-- MENSAGEM DE CONCLUSÃO
-- ============================================

DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Schema do banco de dados criado com sucesso!';
    RAISE NOTICE 'Tabelas: usuarios, produtos, pedidos, itens_pedido';
    RAISE NOTICE 'Dados de exemplo inseridos para testes';
    RAISE NOTICE 'Configurado para Português Brasileiro (pt-BR)';
    RAISE NOTICE 'Timezone: America/Sao_Paulo';
    RAISE NOTICE '========================================';
END $$;
