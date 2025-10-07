import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Estender o tipo Request para incluir usuário
declare global {
  namespace Express {
    interface Request {
      usuario?: {
        id: number;
        email: string;
        nome_usuario: string;
        role: string;
      };
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'sua_chave_secreta_super_segura_mude_em_producao';

/**
 * Middleware para verificar autenticação JWT
 */
export function verificarAutenticacao(req: Request, res: Response, next: NextFunction) {
  try {
    // Buscar token do cookie
    const token = req.cookies?.auth_token;

    if (!token) {
      return res.status(401).json({
        sucesso: false,
        erro: 'Não autenticado',
        mensagem: 'Token de autenticação não fornecido'
      });
    }

    // Verificar e decodificar token
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: number;
      email: string;
      nome_usuario: string;
      role: string;
    };

    // Adicionar informações do usuário à requisição
    req.usuario = decoded;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        sucesso: false,
        erro: 'Token inválido',
        mensagem: 'O token de autenticação é inválido'
      });
    }

    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        sucesso: false,
        erro: 'Token expirado',
        mensagem: 'O token de autenticação expirou. Faça login novamente.'
      });
    }

    return res.status(500).json({
      sucesso: false,
      erro: 'Erro de autenticação',
      mensagem: 'Erro ao verificar autenticação'
    });
  }
}

/**
 * Middleware opcional - não retorna erro se não autenticado
 */
export function autenticacaoOpcional(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.auth_token;

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        id: number;
        email: string;
        nome_usuario: string;
        role: string;
      };
      req.usuario = decoded;
    }

    next();
  } catch (error) {
    // Continuar mesmo se o token for inválido
    next();
  }
}

/**
 * Gerar token JWT
 */
export function gerarToken(payload: { id: number; email: string; nome_usuario: string; role: string }): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: '7d' // Token expira em 7 dias
  });
}

/**
 * Verificar token
 */
export function verificarToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Middleware para verificar se o usuário é admin
 * Deve ser usado após verificarAutenticacao
 */
export function verificarAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.usuario) {
    return res.status(401).json({
      sucesso: false,
      erro: 'Não autenticado',
      mensagem: 'Você precisa estar autenticado para acessar este recurso'
    });
  }

  if (req.usuario.role !== 'admin') {
    return res.status(403).json({
      sucesso: false,
      erro: 'Acesso negado',
      mensagem: 'Você não tem permissão para acessar este recurso'
    });
  }

  next();
}
