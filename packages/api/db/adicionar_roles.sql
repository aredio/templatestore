-- Adicionar campo 'role' na tabela de usuários
-- Execute com: node adicionar-roles.js

-- Adicionar coluna role
ALTER TABLE usuarios 
ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user';

-- Adicionar constraint para validar roles
ALTER TABLE usuarios
ADD CONSTRAINT check_role CHECK (role IN ('user', 'admin'));

-- Criar índice para buscas por role
CREATE INDEX IF NOT EXISTS idx_usuarios_role ON usuarios(role);

-- Atualizar usuário existente para admin (primeiro usuário)
UPDATE usuarios 
SET role = 'admin' 
WHERE id = 1;

-- Comentário
COMMENT ON COLUMN usuarios.role IS 'Papel do usuário: user ou admin';

-- Mensagem de sucesso
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Campo role adicionado com sucesso!';
    RAISE NOTICE 'Roles disponíveis: user, admin';
    RAISE NOTICE 'Primeiro usuário definido como admin';
    RAISE NOTICE '========================================';
END $$;
