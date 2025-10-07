import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export function criarRotasCarrinho(pool: Pool): Router {
  const router = Router();

  /**
   * Função auxiliar para obter ou criar carrinho
   */
  async function obterOuCriarCarrinho(usuarioId: number | null, sessaoId: string) {
    let carrinho;

    if (usuarioId) {
      // Buscar carrinho do usuário logado
      const result = await pool.query(
        'SELECT * FROM carrinhos WHERE usuario_id = $1',
        [usuarioId]
      );
      carrinho = result.rows[0];
    } else {
      // Buscar carrinho da sessão
      const result = await pool.query(
        'SELECT * FROM carrinhos WHERE sessao_id = $1',
        [sessaoId]
      );
      carrinho = result.rows[0];
    }

    // Se não existir, criar novo carrinho
    if (!carrinho) {
      const insertResult = await pool.query(
        'INSERT INTO carrinhos (usuario_id, sessao_id) VALUES ($1, $2) RETURNING *',
        [usuarioId, sessaoId]
      );
      carrinho = insertResult.rows[0];
    }

    return carrinho;
  }

  /**
   * GET /api/carrinho
   * Retorna o carrinho do usuário/sessão atual com todos os itens
   */
  router.get('/', async (req: Request, res: Response) => {
    try {
      // Por enquanto, usar sessão do header ou gerar uma nova
      const sessaoId = req.headers['x-session-id'] as string || uuidv4();
      const usuarioId = req.headers['x-user-id'] ? parseInt(req.headers['x-user-id'] as string) : null;

      const carrinho = await obterOuCriarCarrinho(usuarioId, sessaoId);

      // Buscar itens do carrinho com informações dos produtos
      const query = `
        SELECT 
          ic.id,
          ic.carrinho_id,
          ic.produto_id,
          ic.quantidade,
          ic.preco_unitario,
          ic.data_adicionado,
          p.nome,
          p.descricao,
          p.url_imagem,
          p.quantidade_estoque,
          p.categoria,
          p.ativo,
          (ic.quantidade * ic.preco_unitario) AS subtotal
        FROM itens_carrinho ic
        JOIN produtos p ON ic.produto_id = p.id
        WHERE ic.carrinho_id = $1
        ORDER BY ic.data_adicionado DESC
      `;

      const itensResult = await pool.query(query, [carrinho.id]);

      // Calcular totais
      const totalItens = itensResult.rows.length;
      const totalQuantidade = itensResult.rows.reduce((sum, item) => sum + item.quantidade, 0);
      const valorTotal = itensResult.rows.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);

      res.json({
        sucesso: true,
        dados: {
          carrinho_id: carrinho.id,
          sessao_id: sessaoId,
          usuario_id: usuarioId,
          itens: itensResult.rows,
          resumo: {
            total_itens: totalItens,
            total_quantidade: totalQuantidade,
            valor_total: valorTotal.toFixed(2)
          }
        }
      });

    } catch (error) {
      console.error('Erro ao buscar carrinho:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao buscar carrinho',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * POST /api/carrinho
   * Adiciona um produto ao carrinho
   * Body: { produto_id, quantidade }
   */
  router.post('/', async (req: Request, res: Response) => {
    try {
      const { produto_id, quantidade = 1 } = req.body;

      if (!produto_id) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Produto não especificado',
          mensagem: 'O campo produto_id é obrigatório'
        });
      }

      if (quantidade < 1) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Quantidade inválida',
          mensagem: 'A quantidade deve ser maior que zero'
        });
      }

      const sessaoId = req.headers['x-session-id'] as string || uuidv4();
      const usuarioId = req.headers['x-user-id'] ? parseInt(req.headers['x-user-id'] as string) : null;

      // Buscar informações do produto
      const produtoResult = await pool.query(
        'SELECT * FROM produtos WHERE id = $1 AND ativo = true',
        [produto_id]
      );

      if (produtoResult.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Produto não encontrado',
          mensagem: 'O produto não existe ou não está disponível'
        });
      }

      const produto = produtoResult.rows[0];

      // Verificar estoque
      if (produto.quantidade_estoque < quantidade) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Estoque insuficiente',
          mensagem: `Apenas ${produto.quantidade_estoque} unidade(s) disponível(is)`
        });
      }

      const carrinho = await obterOuCriarCarrinho(usuarioId, sessaoId);

      // Verificar se o produto já está no carrinho
      const itemExistenteResult = await pool.query(
        'SELECT * FROM itens_carrinho WHERE carrinho_id = $1 AND produto_id = $2',
        [carrinho.id, produto_id]
      );

      let item;

      if (itemExistenteResult.rows.length > 0) {
        // Atualizar quantidade do item existente
        const novaQuantidade = itemExistenteResult.rows[0].quantidade + quantidade;

        if (produto.quantidade_estoque < novaQuantidade) {
          return res.status(400).json({
            sucesso: false,
            erro: 'Estoque insuficiente',
            mensagem: `Apenas ${produto.quantidade_estoque} unidade(s) disponível(is)`
          });
        }

        const updateResult = await pool.query(
          `UPDATE itens_carrinho 
           SET quantidade = $1, data_atualizacao = CURRENT_TIMESTAMP 
           WHERE id = $2 
           RETURNING *`,
          [novaQuantidade, itemExistenteResult.rows[0].id]
        );
        item = updateResult.rows[0];
      } else {
        // Adicionar novo item ao carrinho
        const insertResult = await pool.query(
          `INSERT INTO itens_carrinho (carrinho_id, produto_id, quantidade, preco_unitario)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [carrinho.id, produto_id, quantidade, produto.preco]
        );
        item = insertResult.rows[0];
      }

      res.status(201).json({
        sucesso: true,
        mensagem: 'Produto adicionado ao carrinho',
        dados: {
          item_id: item.id,
          produto_id: item.produto_id,
          quantidade: item.quantidade,
          preco_unitario: item.preco_unitario,
          sessao_id: sessaoId
        }
      });

    } catch (error) {
      console.error('Erro ao adicionar ao carrinho:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao adicionar ao carrinho',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * PUT /api/carrinho/itens/:itemId
   * Atualiza a quantidade de um item no carrinho
   * Body: { quantidade }
   */
  router.put('/itens/:itemId', async (req: Request, res: Response) => {
    try {
      const { itemId } = req.params;
      const { quantidade } = req.body;

      if (!quantidade || quantidade < 1) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Quantidade inválida',
          mensagem: 'A quantidade deve ser maior que zero'
        });
      }

      // Buscar item do carrinho
      const itemResult = await pool.query(
        `SELECT ic.*, p.quantidade_estoque, p.nome
         FROM itens_carrinho ic
         JOIN produtos p ON ic.produto_id = p.id
         WHERE ic.id = $1`,
        [itemId]
      );

      if (itemResult.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Item não encontrado',
          mensagem: 'O item não existe no carrinho'
        });
      }

      const item = itemResult.rows[0];

      // Verificar estoque
      if (item.quantidade_estoque < quantidade) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Estoque insuficiente',
          mensagem: `Apenas ${item.quantidade_estoque} unidade(s) disponível(is)`
        });
      }

      // Atualizar quantidade
      const updateResult = await pool.query(
        `UPDATE itens_carrinho 
         SET quantidade = $1, data_atualizacao = CURRENT_TIMESTAMP 
         WHERE id = $2 
         RETURNING *`,
        [quantidade, itemId]
      );

      res.json({
        sucesso: true,
        mensagem: 'Quantidade atualizada',
        dados: updateResult.rows[0]
      });

    } catch (error) {
      console.error('Erro ao atualizar item:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao atualizar item',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * DELETE /api/carrinho/itens/:itemId
   * Remove um item do carrinho
   */
  router.delete('/itens/:itemId', async (req: Request, res: Response) => {
    try {
      const { itemId } = req.params;

      const result = await pool.query(
        'DELETE FROM itens_carrinho WHERE id = $1 RETURNING *',
        [itemId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          sucesso: false,
          erro: 'Item não encontrado',
          mensagem: 'O item não existe no carrinho'
        });
      }

      res.json({
        sucesso: true,
        mensagem: 'Item removido do carrinho'
      });

    } catch (error) {
      console.error('Erro ao remover item:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao remover item',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * DELETE /api/carrinho
   * Limpa todo o carrinho
   */
  router.delete('/', async (req: Request, res: Response) => {
    try {
      const sessaoId = req.headers['x-session-id'] as string;
      const usuarioId = req.headers['x-user-id'] ? parseInt(req.headers['x-user-id'] as string) : null;

      if (!sessaoId && !usuarioId) {
        return res.status(400).json({
          sucesso: false,
          erro: 'Sessão não identificada',
          mensagem: 'Não foi possível identificar o carrinho'
        });
      }

      let query, params;

      if (usuarioId) {
        query = 'DELETE FROM itens_carrinho WHERE carrinho_id IN (SELECT id FROM carrinhos WHERE usuario_id = $1)';
        params = [usuarioId];
      } else {
        query = 'DELETE FROM itens_carrinho WHERE carrinho_id IN (SELECT id FROM carrinhos WHERE sessao_id = $1)';
        params = [sessaoId];
      }

      await pool.query(query, params);

      res.json({
        sucesso: true,
        mensagem: 'Carrinho limpo com sucesso'
      });

    } catch (error) {
      console.error('Erro ao limpar carrinho:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao limpar carrinho',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  return router;
}
