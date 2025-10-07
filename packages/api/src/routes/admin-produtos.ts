import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { verificarAutenticacao, verificarAdmin } from '../middleware/auth';

export function criarRotasAdminProdutos(pool: Pool): Router {
  const router = Router();

  // Aplicar middleware de autenticação e admin em todas as rotas
  router.use(verificarAutenticacao, verificarAdmin);

  /**
   * GET /api/admin/produtos
   * Listar todos os produtos (incluindo inativos)
   */
  router.get('/', async (req: Request, res: Response) => {
    try {
      const { page = 1, limit = 50, ordenar = 'id', ordem = 'asc' } = req.query;
      
      const offset = (Number(page) - 1) * Number(limit);
      const camposOrdenacao = ['id', 'nome', 'preco', 'quantidade_estoque', 'data_criacao'];
      const ordenarPor = camposOrdenacao.includes(ordenar as string) ? ordenar : 'id';
      const ordemSQL = ordem === 'desc' ? 'DESC' : 'ASC';

      const [countResult, produtosResult] = await Promise.all([
        pool.query('SELECT COUNT(*) as total FROM produtos'),
        pool.query(
          `SELECT * FROM produtos 
           ORDER BY ${ordenarPor} ${ordemSQL}
           LIMIT $1 OFFSET $2`,
          [limit, offset]
        )
      ]);

      res.json({
        sucesso: true,
        dados: produtosResult.rows,
        paginacao: {
          pagina_atual: Number(page),
          itens_por_pagina: Number(limit),
          total_itens: parseInt(countResult.rows[0].total),
          total_paginas: Math.ceil(parseInt(countResult.rows[0].total) / Number(limit))
        }
      });
    } catch (error) {
      console.error('Erro ao listar produtos:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao listar produtos',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * GET /api/admin/produtos/:id
   * Obter detalhes de um produto
   */
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const result = await pool.query(
        'SELECT * FROM produtos WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Produto não encontrado',
          mensagem: `Produto com ID ${id} não existe`
        });
      }

      res.json({
        sucesso: true,
        dados: result.rows[0]
      });
    } catch (error) {
      console.error('Erro ao buscar produto:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao buscar produto',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * POST /api/admin/produtos
   * Criar novo produto
   */
  router.post('/', async (req: Request, res: Response) => {
    try {
      const {
        nome,
        descricao,
        preco,
        url_imagem,
        quantidade_estoque,
        categoria,
        ativo = true
      } = req.body;

      // Validações
      if (!nome || !preco) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Dados incompletos',
          mensagem: 'Nome e preço são obrigatórios'
        });
      }

      if (preco < 0) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Preço inválido',
          mensagem: 'O preço não pode ser negativo'
        });
      }

      if (quantidade_estoque && quantidade_estoque < 0) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Estoque inválido',
          mensagem: 'A quantidade em estoque não pode ser negativa'
        });
      }

      const result = await pool.query(
        `INSERT INTO produtos (nome, descricao, preco, url_imagem, quantidade_estoque, categoria, ativo)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [nome, descricao || null, preco, url_imagem || null, quantidade_estoque || 0, categoria || null, ativo]
      );

      res.status(201).json({
        sucesso: true,
        mensagem: 'Produto criado com sucesso',
        dados: result.rows[0]
      });
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao criar produto',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * PUT /api/admin/produtos/:id
   * Atualizar produto existente
   */
  router.put('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const {
        nome,
        descricao,
        preco,
        url_imagem,
        quantidade_estoque,
        categoria,
        ativo
      } = req.body;

      // Verificar se produto existe
      const produtoExiste = await pool.query(
        'SELECT id FROM produtos WHERE id = $1',
        [id]
      );

      if (produtoExiste.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Produto não encontrado',
          mensagem: `Produto com ID ${id} não existe`
        });
      }

      // Validações
      if (preco !== undefined && preco < 0) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Preço inválido',
          mensagem: 'O preço não pode ser negativo'
        });
      }

      if (quantidade_estoque !== undefined && quantidade_estoque < 0) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Estoque inválido',
          mensagem: 'A quantidade em estoque não pode ser negativa'
        });
      }

      const result = await pool.query(
        `UPDATE produtos 
         SET nome = COALESCE($1, nome),
             descricao = COALESCE($2, descricao),
             preco = COALESCE($3, preco),
             url_imagem = COALESCE($4, url_imagem),
             quantidade_estoque = COALESCE($5, quantidade_estoque),
             categoria = COALESCE($6, categoria),
             ativo = COALESCE($7, ativo),
             data_atualizacao = CURRENT_TIMESTAMP
         WHERE id = $8
         RETURNING *`,
        [nome, descricao, preco, url_imagem, quantidade_estoque, categoria, ativo, id]
      );

      res.json({
        sucesso: true,
        mensagem: 'Produto atualizado com sucesso',
        dados: result.rows[0]
      });
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao atualizar produto',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * DELETE /api/admin/produtos/:id
   * Deletar produto
   */
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // Verificar se produto existe
      const produtoExiste = await pool.query(
        'SELECT id FROM produtos WHERE id = $1',
        [id]
      );

      if (produtoExiste.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Produto não encontrado',
          mensagem: `Produto com ID ${id} não existe`
        });
      }

      // Verificar se há itens de pedido relacionados
      const temPedidos = await pool.query(
        'SELECT id FROM itens_pedido WHERE produto_id = $1 LIMIT 1',
        [id]
      );

      if (temPedidos.rows.length > 0) {
        // Não deletar, apenas desativar
        await pool.query(
          'UPDATE produtos SET ativo = false WHERE id = $1',
          [id]
        );

        return res.json({
          sucesso: true,
          mensagem: 'Produto desativado (há pedidos relacionados)',
          acao: 'desativado'
        });
      }

      // Deletar produto
      await pool.query('DELETE FROM produtos WHERE id = $1', [id]);

      res.json({
        sucesso: true,
        mensagem: 'Produto deletado com sucesso',
        acao: 'deletado'
      });
    } catch (error) {
      console.error('Erro ao deletar produto:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao deletar produto',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * PATCH /api/admin/produtos/:id/toggle-ativo
   * Ativar/Desativar produto
   */
  router.patch('/:id/toggle-ativo', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const result = await pool.query(
        `UPDATE produtos 
         SET ativo = NOT ativo,
             data_atualizacao = CURRENT_TIMESTAMP
         WHERE id = $1
         RETURNING *`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Produto não encontrado',
          mensagem: `Produto com ID ${id} não existe`
        });
      }

      res.json({
        sucesso: true,
        mensagem: `Produto ${result.rows[0].ativo ? 'ativado' : 'desativado'} com sucesso`,
        dados: result.rows[0]
      });
    } catch (error) {
      console.error('Erro ao alterar status do produto:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao alterar status',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  return router;
}
