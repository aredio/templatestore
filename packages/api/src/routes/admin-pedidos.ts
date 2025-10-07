import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { verificarAutenticacao, verificarAdmin } from '../middleware/auth';

export function criarRotasAdminPedidos(pool: Pool): Router {
  const router = Router();

  // Aplicar middleware de autenticação e admin em todas as rotas
  router.use(verificarAutenticacao, verificarAdmin);

  /**
   * GET /api/admin/pedidos
   * Listar todos os pedidos com detalhes do usuário
   */
  router.get('/', async (req: Request, res: Response) => {
    try {
      const { page = 1, limit = 50, status, ordenar = 'data_criacao', ordem = 'desc' } = req.query;
      
      const offset = (Number(page) - 1) * Number(limit);
      const camposOrdenacao = ['id', 'data_criacao', 'valor_total', 'status'];
      const ordenarPor = camposOrdenacao.includes(ordenar as string) ? ordenar : 'data_criacao';
      const ordemSQL = ordem === 'asc' ? 'ASC' : 'DESC';

      // Construir WHERE clause
      let whereClause = '';
      const queryParams: any[] = [];
      let paramIndex = 1;

      if (status) {
        whereClause = `WHERE p.status = $${paramIndex}`;
        queryParams.push(status);
        paramIndex++;
      }

      // Query para contar total
      const countQuery = `
        SELECT COUNT(*) as total 
        FROM pedidos p
        ${whereClause}
      `;

      // Query para buscar pedidos com informações do usuário
      const selectQuery = `
        SELECT 
          p.id,
          p.usuario_id,
          p.valor_total,
          p.status,
          p.endereco_entrega,
          p.cep,
          p.cidade,
          p.estado,
          p.observacoes,
          p.data_criacao,
          p.data_atualizacao,
          u.nome_usuario,
          u.email,
          u.nome_completo,
          u.telefone,
          (SELECT COUNT(*) FROM itens_pedido WHERE pedido_id = p.id) as total_itens
        FROM pedidos p
        JOIN usuarios u ON p.usuario_id = u.id
        ${whereClause}
        ORDER BY p.${ordenarPor} ${ordemSQL}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      queryParams.push(limit, offset);

      const [countResult, pedidosResult] = await Promise.all([
        pool.query(countQuery, status ? [status] : []),
        pool.query(selectQuery, queryParams)
      ]);

      res.json({
        sucesso: true,
        dados: pedidosResult.rows,
        paginacao: {
          pagina_atual: Number(page),
          itens_por_pagina: Number(limit),
          total_itens: parseInt(countResult.rows[0].total),
          total_paginas: Math.ceil(parseInt(countResult.rows[0].total) / Number(limit))
        }
      });
    } catch (error) {
      console.error('Erro ao listar pedidos:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao listar pedidos',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * GET /api/admin/pedidos/:id
   * Obter detalhes completos de um pedido específico
   */
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // Buscar informações do pedido com dados do usuário
      const pedidoQuery = `
        SELECT 
          p.*,
          u.nome_usuario,
          u.email,
          u.nome_completo,
          u.telefone,
          u.cpf
        FROM pedidos p
        JOIN usuarios u ON p.usuario_id = u.id
        WHERE p.id = $1
      `;

      const pedidoResult = await pool.query(pedidoQuery, [id]);

      if (pedidoResult.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Pedido não encontrado',
          mensagem: `Pedido com ID ${id} não existe`
        });
      }

      const pedido = pedidoResult.rows[0];

      // Buscar itens do pedido com informações dos produtos
      const itensQuery = `
        SELECT 
          ip.id,
          ip.quantidade,
          ip.preco_unitario,
          ip.data_criacao,
          p.id as produto_id,
          p.nome as produto_nome,
          p.descricao as produto_descricao,
          p.url_imagem as produto_imagem,
          p.categoria as produto_categoria,
          (ip.quantidade * ip.preco_unitario) as subtotal
        FROM itens_pedido ip
        JOIN produtos p ON ip.produto_id = p.id
        WHERE ip.pedido_id = $1
        ORDER BY ip.id
      `;

      const itensResult = await pool.query(itensQuery, [id]);

      res.json({
        sucesso: true,
        dados: {
          ...pedido,
          itens: itensResult.rows
        }
      });
    } catch (error) {
      console.error('Erro ao buscar pedido:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao buscar pedido',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * PATCH /api/admin/pedidos/:id/status
   * Atualizar status de um pedido
   */
  router.patch('/:id/status', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Validar status
      const statusValidos = ['pendente', 'processando', 'enviado', 'entregue', 'cancelado'];
      if (!status || !statusValidos.includes(status)) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Status inválido',
          mensagem: `Status deve ser um dos seguintes: ${statusValidos.join(', ')}`
        });
      }

      // Verificar se pedido existe
      const pedidoExiste = await pool.query(
        'SELECT id, status FROM pedidos WHERE id = $1',
        [id]
      );

      if (pedidoExiste.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Pedido não encontrado',
          mensagem: `Pedido com ID ${id} não existe`
        });
      }

      const statusAnterior = pedidoExiste.rows[0].status;

      // Atualizar status
      const result = await pool.query(
        `UPDATE pedidos 
         SET status = $1,
             data_atualizacao = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [status, id]
      );

      res.json({
        sucesso: true,
        mensagem: `Status atualizado de "${statusAnterior}" para "${status}"`,
        dados: result.rows[0]
      });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao atualizar status',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * GET /api/admin/pedidos/estatisticas/resumo
   * Obter estatísticas gerais dos pedidos
   */
  router.get('/estatisticas/resumo', async (req: Request, res: Response) => {
    try {
      const query = `
        SELECT 
          COUNT(*) as total_pedidos,
          COUNT(CASE WHEN status = 'pendente' THEN 1 END) as pendentes,
          COUNT(CASE WHEN status = 'processando' THEN 1 END) as processando,
          COUNT(CASE WHEN status = 'enviado' THEN 1 END) as enviados,
          COUNT(CASE WHEN status = 'entregue' THEN 1 END) as entregues,
          COUNT(CASE WHEN status = 'cancelado' THEN 1 END) as cancelados,
          COALESCE(SUM(valor_total), 0) as receita_total,
          COALESCE(AVG(valor_total), 0) as ticket_medio,
          COUNT(CASE WHEN DATE(data_criacao) = CURRENT_DATE THEN 1 END) as pedidos_hoje
        FROM pedidos
      `;

      const result = await pool.query(query);

      res.json({
        sucesso: true,
        dados: result.rows[0]
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao buscar estatísticas',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * DELETE /api/admin/pedidos/:id
   * Deletar um pedido (apenas se status for 'pendente' ou 'cancelado')
   */
  router.delete('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // Verificar status do pedido
      const pedidoResult = await pool.query(
        'SELECT id, status FROM pedidos WHERE id = $1',
        [id]
      );

      if (pedidoResult.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Pedido não encontrado',
          mensagem: `Pedido com ID ${id} não existe`
        });
      }

      const status = pedidoResult.rows[0].status;

      if (status !== 'pendente' && status !== 'cancelado') {
        return res.status(400).json({
          sucesso: false,
          erro: 'Não é possível deletar',
          mensagem: 'Apenas pedidos pendentes ou cancelados podem ser deletados'
        });
      }

      // Deletar pedido (itens serão deletados em cascata)
      await pool.query('DELETE FROM pedidos WHERE id = $1', [id]);

      res.json({
        sucesso: true,
        mensagem: 'Pedido deletado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao deletar pedido:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao deletar pedido',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  return router;
}
