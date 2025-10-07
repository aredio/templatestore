import { Router, Request, Response } from 'express';
import { Pool } from 'pg';

export function criarRotasProdutos(pool: Pool): Router {
  const router = Router();

  /**
   * GET /api/produtos
   * Retorna lista paginada de produtos com ordenação e filtragem
   * 
   * Query Parameters:
   * - page: número da página (padrão: 1)
   * - limit: itens por página (padrão: 12, máx: 100)
   * - ordenar: campo para ordenação (nome, preco, data_criacao)
   * - ordem: direção da ordenação (asc, desc) (padrão: asc)
   * - categoria: filtrar por categoria
   * - busca: buscar por nome ou descrição
   * - preco_min: preço mínimo
   * - preco_max: preço máximo
   * - ativo: filtrar produtos ativos (true/false)
   */
  router.get('/', async (req: Request, res: Response) => {
    try {
      // Parâmetros de paginação
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 12));
      const offset = (page - 1) * limit;

      // Parâmetros de ordenação
      const camposOrdenacao = ['nome', 'preco', 'data_criacao', 'quantidade_estoque'];
      const ordenarPor = camposOrdenacao.includes(req.query.ordenar as string) 
        ? req.query.ordenar as string 
        : 'data_criacao';
      const ordem = req.query.ordem === 'asc' ? 'ASC' : 'DESC';

      // Parâmetros de filtragem
      const categoria = req.query.categoria as string;
      const busca = req.query.busca as string;
      const precoMin = req.query.preco_min ? parseFloat(req.query.preco_min as string) : null;
      const precoMax = req.query.preco_max ? parseFloat(req.query.preco_max as string) : null;
      const ativo = req.query.ativo !== undefined ? req.query.ativo === 'true' : true;

      // Construir query SQL dinamicamente
      let whereConditions: string[] = [];
      let queryParams: any[] = [];
      let paramIndex = 1;

      // Filtro de produtos ativos
      whereConditions.push(`ativo = $${paramIndex}`);
      queryParams.push(ativo);
      paramIndex++;

      // Filtro por categoria
      if (categoria) {
        whereConditions.push(`categoria = $${paramIndex}`);
        queryParams.push(categoria);
        paramIndex++;
      }

      // Filtro por busca (nome ou descrição)
      if (busca) {
        whereConditions.push(`(nome ILIKE $${paramIndex} OR descricao ILIKE $${paramIndex})`);
        queryParams.push(`%${busca}%`);
        paramIndex++;
      }

      // Filtro por preço mínimo
      if (precoMin !== null) {
        whereConditions.push(`preco >= $${paramIndex}`);
        queryParams.push(precoMin);
        paramIndex++;
      }

      // Filtro por preço máximo
      if (precoMax !== null) {
        whereConditions.push(`preco <= $${paramIndex}`);
        queryParams.push(precoMax);
        paramIndex++;
      }

      const whereClause = whereConditions.length > 0 
        ? `WHERE ${whereConditions.join(' AND ')}` 
        : '';

      // Query para contar total de produtos
      const countQuery = `
        SELECT COUNT(*) as total
        FROM produtos
        ${whereClause}
      `;

      // Query para buscar produtos
      const selectQuery = `
        SELECT 
          id,
          nome,
          descricao,
          preco,
          url_imagem,
          quantidade_estoque,
          categoria,
          ativo,
          data_criacao,
          data_atualizacao
        FROM produtos
        ${whereClause}
        ORDER BY ${ordenarPor} ${ordem}
        LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
      `;

      queryParams.push(limit, offset);

      // Executar queries
      const [countResult, produtosResult] = await Promise.all([
        pool.query(countQuery, queryParams.slice(0, -2)),
        pool.query(selectQuery, queryParams)
      ]);

      const total = parseInt(countResult.rows[0].total);
      const totalPaginas = Math.ceil(total / limit);

      // Resposta com metadados de paginação
      res.json({
        sucesso: true,
        dados: produtosResult.rows,
        paginacao: {
          pagina_atual: page,
          itens_por_pagina: limit,
          total_itens: total,
          total_paginas: totalPaginas,
          tem_proxima: page < totalPaginas,
          tem_anterior: page > 1
        },
        filtros: {
          ordenar: ordenarPor,
          ordem,
          categoria: categoria || null,
          busca: busca || null,
          preco_min: precoMin,
          preco_max: precoMax,
          ativo
        }
      });

    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao buscar produtos',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  /**
   * GET /api/produtos/:id
   * Retorna um produto específico por ID
   */
  router.get('/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const query = `
        SELECT 
          id,
          nome,
          descricao,
          preco,
          url_imagem,
          quantidade_estoque,
          categoria,
          ativo,
          data_criacao,
          data_atualizacao
        FROM produtos
        WHERE id = $1
      `;

      const result = await pool.query(query, [id]);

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
   * GET /api/produtos/categorias/listar
   * Retorna lista de categorias disponíveis
   */
  router.get('/categorias/listar', async (req: Request, res: Response) => {
    try {
      const query = `
        SELECT DISTINCT categoria, COUNT(*) as total_produtos
        FROM produtos
        WHERE categoria IS NOT NULL AND ativo = true
        GROUP BY categoria
        ORDER BY categoria
      `;

      const result = await pool.query(query);

      res.json({
        sucesso: true,
        dados: result.rows
      });

    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      res.status(500).json({
        sucesso: false,
        erro: 'Erro ao buscar categorias',
        mensagem: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    }
  });

  return router;
}
