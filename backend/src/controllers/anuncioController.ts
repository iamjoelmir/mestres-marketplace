import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/database';

// Listar todos os anúncios (admin)
export const getAnuncios = async (_req: AuthRequest, res: Response) => {
  try {
    const anuncios = await prisma.anuncio.findMany({
      orderBy: { posicao: 'asc' },
      include: {
        metricas: {
          select: {
            tipo: true,
          },
        },
      },
    });

    // Calcular estatísticas
    const anunciosComStats = anuncios.map((anuncio: any) => {
      const visualizacoes = anuncio.metricas.filter((m: any) => m.tipo === 'visualizacao').length;
      const cliques = anuncio.metricas.filter((m: any) => m.tipo === 'clique').length;
      const ctr = visualizacoes > 0 ? ((cliques / visualizacoes) * 100).toFixed(2) : '0.00';

      return {
        ...anuncio,
        visualizacoes,
        cliques,
        ctr: parseFloat(ctr),
        metricas: undefined, // Remover do resultado
      };
    });

    return res.json({ anuncios: anunciosComStats });
  } catch (error) {
    console.error('Erro ao buscar anúncios:', error);
    return res.status(500).json({ error: 'Erro ao buscar anúncios' });
  }
};

// Obter anúncios ativos (público)
export const getAnunciosAtivos = async (_req: AuthRequest, res: Response) => {
  try {
    const config = await prisma.configuracao.findFirst();

    if (!config || !config.anunciosAtivos) {
      return res.json([]);
    }

    const agora = new Date();
    const horaAtual = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}`;

    const anuncios = await prisma.anuncio.findMany({
      where: {
        ativo: true,
        OR: [
          { dataInicio: null, dataFim: null },
          {
            AND: [
              { dataInicio: { lte: agora } },
              { dataFim: { gte: agora } },
            ],
          },
          { dataInicio: { lte: agora }, dataFim: null },
          { dataInicio: null, dataFim: { gte: agora } },
        ],
      },
      orderBy: { posicao: 'asc' },
      select: {
        id: true,
        titulo: true,
        imagemUrl: true,
        linkDestino: true,
        posicao: true,
        horaInicio: true,
        horaFim: true,
      },
    });

    // Filtrar por horário
    const anunciosFiltrados = anuncios.filter((anuncio: any) => {
      if (!anuncio.horaInicio || !anuncio.horaFim) return true;
      return horaAtual >= anuncio.horaInicio && horaAtual <= anuncio.horaFim;
    });

    return res.json(anunciosFiltrados);
  } catch (error) {
    console.error('Erro ao buscar anúncios ativos:', error);
    return res.status(500).json({ error: 'Erro ao buscar anúncios ativos' });
  }
};

// Criar anúncio (admin)
export const criarAnuncio = async (req: AuthRequest, res: Response) => {
  try {
    const {
      titulo,
      imagemUrl,
      linkDestino,
      posicao,
      horaInicio,
      horaFim,
      dataInicio,
      dataFim,
    } = req.body;

    const anuncio = await prisma.anuncio.create({
      data: {
        titulo,
        imagemUrl,
        linkDestino,
        posicao: posicao || 0,
        horaInicio,
        horaFim,
        dataInicio: dataInicio ? new Date(dataInicio) : null,
        dataFim: dataFim ? new Date(dataFim) : null,
        ativo: true,
      },
    });

    return res.json({
      message: 'Anúncio criado com sucesso',
      anuncio,
    });
  } catch (error) {
    console.error('Erro ao criar anúncio:', error);
    return res.status(500).json({ error: 'Erro ao criar anúncio' });
  }
};

// Atualizar anúncio (admin)
export const atualizarAnuncio = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      titulo,
      imagemUrl,
      linkDestino,
      ativo,
      posicao,
      horaInicio,
      horaFim,
      dataInicio,
      dataFim,
    } = req.body;

    const anuncio = await prisma.anuncio.update({
      where: { id: parseInt(id) },
      data: {
        titulo,
        imagemUrl,
        linkDestino,
        ativo,
        posicao,
        horaInicio,
        horaFim,
        dataInicio: dataInicio ? new Date(dataInicio) : null,
        dataFim: dataFim ? new Date(dataFim) : null,
      },
    });

    return res.json({
      message: 'Anúncio atualizado com sucesso',
      anuncio,
    });
  } catch (error) {
    console.error('Erro ao atualizar anúncio:', error);
    return res.status(500).json({ error: 'Erro ao atualizar anúncio' });
  }
};

// Deletar anúncio (admin)
export const deletarAnuncio = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.anuncio.delete({
      where: { id: parseInt(id) },
    });

    return res.json({ message: 'Anúncio deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar anúncio:', error);
    return res.status(500).json({ error: 'Erro ao deletar anúncio' });
  }
};

// Toggle ativo/inativo
export const toggleAnuncio = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const anuncio = await prisma.anuncio.findUnique({
      where: { id: parseInt(id) },
    });

    if (!anuncio) {
      return res.status(404).json({ error: 'Anúncio não encontrado' });
    }

    const atualizado = await prisma.anuncio.update({
      where: { id: parseInt(id) },
      data: { ativo: !anuncio.ativo },
    });

    return res.json({
      message: `Anúncio ${atualizado.ativo ? 'ativado' : 'desativado'} com sucesso`,
      anuncio: atualizado,
    });
  } catch (error) {
    console.error('Erro ao toggle anúncio:', error);
    return res.status(500).json({ error: 'Erro ao alternar anúncio' });
  }
};

// Registrar visualização
export const registrarVisualizacao = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const ip = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await prisma.metricaAnuncio.create({
      data: {
        anuncioId: parseInt(id),
        tipo: 'visualizacao',
        ip: ip || 'unknown',
        userAgent: userAgent || 'unknown',
      },
    });

    await prisma.anuncio.update({
      where: { id: parseInt(id) },
      data: {
        visualizacoes: { increment: 1 },
      },
    });

    return res.json({ message: 'Visualização registrada' });
  } catch (error) {
    console.error('Erro ao registrar visualização:', error);
    return res.status(500).json({ error: 'Erro ao registrar visualização' });
  }
};

// Registrar clique
export const registrarClique = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const ip = req.ip || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    await prisma.metricaAnuncio.create({
      data: {
        anuncioId: parseInt(id),
        tipo: 'clique',
        ip: ip || 'unknown',
        userAgent: userAgent || 'unknown',
      },
    });

    await prisma.anuncio.update({
      where: { id: parseInt(id) },
      data: {
        cliques: { increment: 1 },
      },
    });

    return res.json({ message: 'Clique registrado' });
  } catch (error) {
    console.error('Erro ao registrar clique:', error);
    return res.status(500).json({ error: 'Erro ao registrar clique' });
  }
};

// Obter métricas detalhadas de um anúncio
export const getMetricasAnuncio = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { datainicio, datafim } = req.query;

    const where: any = {
      anuncioId: parseInt(id),
    };

    if (datainicio && datafim) {
      where.createdAt = {
        gte: new Date(datainicio as string),
        lte: new Date(datafim as string),
      };
    }

    const metricas = await prisma.metricaAnuncio.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const visualizacoes = metricas.filter((m: any) => m.tipo === 'visualizacao').length;
    const cliques = metricas.filter((m: any) => m.tipo === 'clique').length;
    const ctr = visualizacoes > 0 ? ((cliques / visualizacoes) * 100).toFixed(2) : '0.00';

    // Agrupar por dia
    const porDia: any = {};
    metricas.forEach((metrica: any) => {
      const dia = metrica.createdAt.toISOString().split('T')[0];
      if (!porDia[dia]) {
        porDia[dia] = { visualizacoes: 0, cliques: 0 };
      }
      if (metrica.tipo === 'visualizacao') {
        porDia[dia].visualizacoes++;
      } else {
        porDia[dia].cliques++;
      }
    });

    return res.json({
      totalVisualizacoes: visualizacoes,
      totalCliques: cliques,
      ctr: parseFloat(ctr),
      porDia,
    });
  } catch (error) {
    console.error('Erro ao buscar métricas:', error);
    return res.status(500).json({ error: 'Erro ao buscar métricas' });
  }
};
