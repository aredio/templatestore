-- Script de Criação do Banco de Dados
-- Execute no servidor PostgreSQL em 192.168.31.162
-- Configurado para Português Brasileiro (pt-BR)

-- Criar o banco de dados com locale pt-BR
CREATE DATABASE ecommerce
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'pt_BR.UTF-8'
    LC_CTYPE = 'pt_BR.UTF-8'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1
    TEMPLATE = template0;

-- Mensagem de sucesso
SELECT 'Banco de dados "ecommerce" criado com sucesso!' AS mensagem;

-- Nota: Se o locale pt_BR.UTF-8 não estiver disponível, use:
-- LC_COLLATE = 'Portuguese_Brazil.1252' (Windows)
-- LC_CTYPE = 'Portuguese_Brazil.1252' (Windows)
