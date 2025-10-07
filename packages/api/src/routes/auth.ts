import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import { gerarToken, verificarAutenticacao } from '../middleware/auth';

const SALT_ROUNDS = 10;

export function criarRotasAuth(pool: Pool): Router {
  const router = Router();

  /**
   * POST /api/auth/register
   * Registrar novo usuário
   */
  router.post('/register', async (req: Request, res: Response) => {
    try {
      const { nome_usuario, email, senha, nome_completo, telefone, cpf } = req.body;

      // Validações
      if (!nome_usuario || !email || !senha) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Dados incompletos',
          mensagem: 'Nome de usuário, email e senha são obrigatórios'
        });
      }

      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Email inválido',
          mensagem: 'Por favor, forneça um email válido'
        });
      }

      // Validar tamanho da senha
      if (senha.length < 6) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Senha fraca',
          mensagem: 'A senha deve ter pelo menos 6 caracteres'
        });
      }

      // Validar tamanho do nome de usuário
      if (nome_usuario.length < 3) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Nome de usuário inválido',
          mensagem: 'O nome de usuário deve ter pelo menos 3 caracteres'
        });
      }

      // Verificar se email já existe
      const emailExiste = await pool.query(
        'SELECT id FROM usuarios WHERE email = $1',
        [email]
      );

      if (emailExiste.rows.length > 0) {
        return res.status(409).json({
          sucesso: false,
          erro: 'Email já cadastrado',
          mensagem: 'Este email já está em uso'
        });
      }

      // Verificar se nome de usuário já existe
      const usuarioExiste = await pool.query(
        'SELECT id FROM usuarios WHERE nome_usuario = $1',
        [nome_usuario]
      );

      if (usuarioExiste.rows.length > 0) {
        return res.status(409).json({
          sucesso: false,
          erro: 'Nome de usuário já existe',
          mensagem: 'Este nome de usuário já está em uso'
        });
      }

      // Hash da senha
      const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);

      // Inserir usuário no banco
      const result = await pool.query(
        `INSERT INTO usuarios (nome_usuario, email, senha_hash, nome_completo, telefone, cpf)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, nome_usuario, email, nome_completo, role, data_criacao`,
        [nome_usuario, email, senhaHash, nome_completo || null, telefone || null, cpf || null]
      );

      const usuario = result.rows[0];

      // Gerar token JWT
      const token = gerarToken({
        id: usuario.id,
        email: usuario.email,
        nome_usuario: usuario.nome_usuario,
        role: usuario.role || 'user'
      });

      // Definir cookie HttpOnly
      res.cookie('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // HTTPS apenas em produção
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
      });

      res.status(201).json({
        sucesso: true,
        mensagem: 'Usuário registrado com sucesso',
        dados: {
          id: usuario.id,
          nome_usuario: usuario.nome_usuario,
          email: usuario.email,
          nome_completo: usuario.nome_completo,
          data_criacao: usuario.data_criacao
        }
      });

    } catch (error) {
      console.error('Erro ao registrar usuário:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao registrar usuário',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * POST /api/auth/login
   * Fazer login
   */
  router.post('/login', async (req: Request, res: Response) => {
    try {
      const { email, senha } = req.body;

      // Validações
      if (!email || !senha) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Dados incompletos',
          mensagem: 'Email e senha são obrigatórios'
        });
      }

      // Buscar usuário por email
      const result = await pool.query(
        'SELECT id, nome_usuario, email, senha_hash, nome_completo, role FROM usuarios WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({
          sucesso: false,
          erro: 'Credenciais inválidas',
          mensagem: 'Email ou senha incorretos'
        });
      }

      const usuario = result.rows[0];

      // Verificar senha
      const senhaValida = await bcrypt.compare(senha, usuario.senha_hash);

      if (!senhaValida) {
        return res.status(401).json({
          sucesso: false,
          erro: 'Credenciais inválidas',
          mensagem: 'Email ou senha incorretos'
        });
      }

      // Gerar token JWT
      const token = gerarToken({
        id: usuario.id,
        email: usuario.email,
        nome_usuario: usuario.nome_usuario,
        role: usuario.role || 'user'
      });

      // Definir cookie HttpOnly
      res.cookie('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 dias
      });

      res.json({
        sucesso: true,
        mensagem: 'Login realizado com sucesso',
        dados: {
          id: usuario.id,
          nome_usuario: usuario.nome_usuario,
          email: usuario.email,
          nome_completo: usuario.nome_completo
        }
      });

    } catch (error) {
      console.error('Erro ao fazer login:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao fazer login',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * POST /api/auth/logout
   * Fazer logout
   */
  router.post('/logout', (req: Request, res: Response) => {
    res.clearCookie('auth_token');
    res.json({
      sucesso: true,
      mensagem: 'Logout realizado com sucesso'
    });
  });

  /**
   * GET /api/auth/me
   * Obter informações do usuário autenticado
   */
  router.get('/me', verificarAutenticacao, async (req: Request, res: Response) => {
    try {
      const result = await pool.query(
        'SELECT id, nome_usuario, email, nome_completo, telefone, cpf, data_criacao FROM usuarios WHERE id = $1',
        [req.usuario!.id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Usuário não encontrado',
          mensagem: 'O usuário não existe'
        });
      }

      res.json({
        sucesso: true,
        dados: result.rows[0]
      });

    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao buscar usuário',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * PUT /api/auth/perfil
   * Atualizar perfil do usuário
   */
  router.put('/perfil', verificarAutenticacao, async (req: Request, res: Response) => {
    try {
      const { nome_completo, telefone } = req.body;
      const usuarioId = req.usuario!.id;

      const result = await pool.query(
        `UPDATE usuarios 
         SET nome_completo = COALESCE($1, nome_completo),
             telefone = COALESCE($2, telefone),
             data_atualizacao = CURRENT_TIMESTAMP
         WHERE id = $3
         RETURNING id, nome_usuario, email, nome_completo, telefone, cpf`,
        [nome_completo, telefone, usuarioId]
      );

      res.json({
        sucesso: true,
        mensagem: 'Perfil atualizado com sucesso',
        dados: result.rows[0]
      });

    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao atualizar perfil',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  return router;
}
