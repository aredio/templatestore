-- Script para criar tabelas do carrinho de compras
-- Execute com: node criar-tabelas-carrinho.js

-- ============================================
-- TABELA DE CARRINHOS
-- ============================================
CREATE TABLE IF NOT EXISTS carrinhos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER,
    sessao_id VARCHAR(255),
    data_criacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Chave estrangeira opcional (para usuários logados)
    CONSTRAINT fk_carrinhos_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    -- Garantir que cada usuário ou sessão tenha apenas um carrinho
    CONSTRAINT unique_usuario_carrinho UNIQUE (usuario_id),
    CONSTRAINT unique_sessao_carrinho UNIQUE (sessao_id),
    
    -- Pelo menos um identificador deve estar presente
    CONSTRAINT check_identificador CHECK (usuario_id IS NOT NULL OR sessao_id IS NOT NULL)
);

-- Índices para buscas rápidas
CREATE INDEX idx_carrinhos_usuario_id ON carrinhos(usuario_id);
CREATE INDEX idx_carrinhos_sessao_id ON carrinhos(sessao_id);

-- Comentários
COMMENT ON TABLE carrinhos IS 'Carrinhos de compras dos usuários';
COMMENT ON COLUMN carrinhos.usuario_id IS 'ID do usuário logado (opcional)';
COMMENT ON COLUMN carrinhos.sessao_id IS 'ID da sessão para usuários não logados';

-- ============================================
-- TABELA DE ITENS DO CARRINHO
-- ============================================
CREATE TABLE IF NOT EXISTS itens_carrinho (
    id SERIAL PRIMARY KEY,
    carrinho_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL DEFAULT 1,
    preco_unitario DECIMAL(10, 2) NOT NULL,
    data_adicionado TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Chaves estrangeiras
    CONSTRAINT fk_itens_carrinho_carrinho
        FOREIGN KEY (carrinho_id)
        REFERENCES carrinhos(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_itens_carrinho_produto
        FOREIGN KEY (produto_id)
        REFERENCES produtos(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    
    -- Restrições
    CONSTRAINT quantidade_positiva CHECK (quantidade > 0),
    CONSTRAINT preco_unitario_positivo CHECK (preco_unitario >= 0),
    
    -- Garantir que cada produto apareça apenas uma vez por carrinho
    CONSTRAINT unique_produto_carrinho UNIQUE (carrinho_id, produto_id)
);

-- Índices para buscas rápidas
CREATE INDEX idx_itens_carrinho_carrinho_id ON itens_carrinho(carrinho_id);
CREATE INDEX idx_itens_carrinho_produto_id ON itens_carrinho(produto_id);

-- Comentários
COMMENT ON TABLE itens_carrinho IS 'Itens adicionados aos carrinhos';
COMMENT ON COLUMN itens_carrinho.preco_unitario IS 'Preço do produto no momento da adição ao carrinho';

-- ============================================
-- FUNÇÃO PARA ATUALIZAR data_atualizacao
-- ============================================
CREATE OR REPLACE FUNCTION atualizar_data_carrinho()
RETURNS TRIGGER AS $$
BEGIN
    NEW.data_atualizacao = CURRENT_TIMESTAMP;
    
    -- Atualizar também a data do carrinho pai
    UPDATE carrinhos 
    SET data_atualizacao = CURRENT_TIMESTAMP 
    WHERE id = NEW.carrinho_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar data_atualizacao automaticamente
DROP TRIGGER IF EXISTS trg_itens_carrinho_data_atualizacao ON itens_carrinho;
CREATE TRIGGER trg_itens_carrinho_data_atualizacao
BEFORE UPDATE ON itens_carrinho
FOR EACH ROW
EXECUTE FUNCTION atualizar_data_carrinho();

-- ============================================
-- VIEW PARA RESUMO DO CARRINHO
-- ============================================
CREATE OR REPLACE VIEW resumo_carrinho AS
SELECT 
    c.id AS carrinho_id,
    c.usuario_id,
    c.sessao_id,
    COUNT(ic.id) AS total_itens,
    SUM(ic.quantidade) AS total_quantidade,
    SUM(ic.quantidade * ic.preco_unitario) AS valor_total,
    c.data_criacao,
    c.data_atualizacao
FROM carrinhos c
LEFT JOIN itens_carrinho ic ON c.id = ic.carrinho_id
GROUP BY c.id, c.usuario_id, c.sessao_id, c.data_criacao, c.data_atualizacao;

-- Comentário
COMMENT ON VIEW resumo_carrinho IS 'Resumo dos carrinhos com totais calculados';

-- ============================================
-- FUNÇÃO PARA LIMPAR CARRINHOS ANTIGOS
-- ============================================
CREATE OR REPLACE FUNCTION limpar_carrinhos_antigos(dias_inatividade INTEGER DEFAULT 30)
RETURNS INTEGER AS $$
DECLARE
    carrinhos_removidos INTEGER;
BEGIN
    -- Remover carrinhos de sessões não logadas inativos há mais de X dias
    DELETE FROM carrinhos
    WHERE usuario_id IS NULL
    AND data_atualizacao < CURRENT_TIMESTAMP - (dias_inatividade || ' days')::INTERVAL;
    
    GET DIAGNOSTICS carrinhos_removidos = ROW_COUNT;
    
    RETURN carrinhos_removidos;
END;
$$ LANGUAGE plpgsql;

-- Comentário
COMMENT ON FUNCTION limpar_carrinhos_antigos IS 'Remove carrinhos de sessões antigas para manter o banco limpo';

-- ============================================
-- MENSAGEM DE CONCLUSÃO
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Tabelas de carrinho criadas com sucesso!';
    RAISE NOTICE 'Tabelas: carrinhos, itens_carrinho';
    RAISE NOTICE 'View: resumo_carrinho';
    RAISE NOTICE 'Função: limpar_carrinhos_antigos()';
    RAISE NOTICE '========================================';
END $$;
