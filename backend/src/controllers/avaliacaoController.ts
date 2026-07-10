import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/database';
import { calculatePopularityScore } from '../utils/ranking';

export const createAvaliacao = async (req: AuthRequest, res: Response) => {
  try {
    const { profissionalId, estrelas, comentario } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    // Buscar perfil do cliente
    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    // Verificar se já existe contato
    const contato = await prisma.contato.findFirst({
      where: {
        clienteId: cliente.id,
        profissionalId: parseInt(profissionalId),
      },
    });

    if (!contato) {
      return res.status(403).json({
        error: 'Você precisa entrar em contato antes de avaliar',
      });
    }

    // Criar ou atualizar avaliação
    const avaliacao = await prisma.avaliacao.upsert({
      where: {
        clienteId_profissionalId: {
          clienteId: cliente.id,
          profissionalId: parseInt(profissionalId),
        },
      },
      update: {
        estrelas: parseInt(estrelas),
        comentario,
      },
      create: {
        clienteId: cliente.id,
        profissionalId: parseInt(profissionalId),
        estrelas: parseInt(estrelas),
        comentario,
      },
    });

    // Recalcular média de avaliações
    const avaliacoes = await prisma.avaliacao.findMany({
      where: { profissionalId: parseInt(profissionalId) },
    });

    const media =
      avaliacoes.reduce((acc: number, av: any) => acc + av.estrelas, 0) / avaliacoes.length;

    // Atualizar profissional
    const profissional = await prisma.perfilProfissional.update({
      where: { id: parseInt(profissionalId) },
      data: {
        mediaAvaliacoes: Math.round(media * 10) / 10,
        totalAvaliacoes: avaliacoes.length,
      },
    });

    // Recalcular score de popularidade
    const novoScore = calculatePopularityScore({
      totalWhatsappCliques: profissional.totalWhatsappCliques,
      totalLigacoes: profissional.totalLigacoes,
      totalContatos: profissional.totalContatos,
      mediaAvaliacoes: profissional.mediaAvaliacoes,
      totalAvaliacoes: profissional.totalAvaliacoes,
    });

    await prisma.perfilProfissional.update({
      where: { id: parseInt(profissionalId) },
      data: { scorePopularidade: novoScore },
    });

    return res.json({
      message: 'Avaliação criada com sucesso',
      avaliacao,
    });
  } catch (error) {
    console.error('Erro ao criar avaliação:', error);
    return res.status(500).json({ error: 'Erro ao criar avaliação' });
  }
};

export const responderAvaliacao = async (req: AuthRequest, res: Response) => {
  try {
    const { avaliacaoId, resposta } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    // Buscar perfil do profissional
    const profissional = await prisma.perfilProfissional.findUnique({
      where: { userId },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Profissional não encontrado' });
    }

    // Verificar se a avaliação pertence ao profissional
    const avaliacao = await prisma.avaliacao.findUnique({
      where: { id: parseInt(avaliacaoId) },
    });

    if (!avaliacao || avaliacao.profissionalId !== profissional.id) {
      return res.status(403).json({ error: 'Avaliação não encontrada' });
    }

    // Atualizar resposta
    const updated = await prisma.avaliacao.update({
      where: { id: parseInt(avaliacaoId) },
      data: { resposta },
    });

    return res.json({
      message: 'Resposta adicionada com sucesso',
      avaliacao: updated,
    });
  } catch (error) {
    console.error('Erro ao responder avaliação:', error);
    return res.status(500).json({ error: 'Erro ao responder avaliação' });
  }
};

export const curtirAvaliacao = async (req: AuthRequest, res: Response) => {
  try {
    const { avaliacaoId } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const avaliacao = await prisma.avaliacao.update({
      where: { id: parseInt(avaliacaoId) },
      data: {
        curtidas: { increment: 1 },
      },
    });

    return res.json({
      message: 'Avaliação curtida',
      avaliacao,
    });
  } catch (error) {
    console.error('Erro ao curtir avaliação:', error);
    return res.status(500).json({ error: 'Erro ao curtir avaliação' });
  }
};

export const deleteAvaliacao = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const avaliacao = await prisma.avaliacao.findUnique({
      where: { id: parseInt(id) },
      include: { cliente: true },
    });

    if (!avaliacao) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    // Apenas o cliente que criou ou admin pode deletar
    if (avaliacao.cliente.userId !== userId && userRole !== 'ADMIN') {
      return res.status(403).json({ error: 'Acesso negado' });
    }

    await prisma.avaliacao.delete({
      where: { id: parseInt(id) },
    });

    // Recalcular média
    const avaliacoes = await prisma.avaliacao.findMany({
      where: { profissionalId: avaliacao.profissionalId },
    });

    const media =
      avaliacoes.length > 0
        ? avaliacoes.reduce((acc: number, av: any) => acc + av.estrelas, 0) /
          avaliacoes.length
        : 0;

    await prisma.perfilProfissional.update({
      where: { id: avaliacao.profissionalId },
      data: {
        mediaAvaliacoes: Math.round(media * 10) / 10,
        totalAvaliacoes: avaliacoes.length,
      },
    });

    return res.json({ message: 'Avaliação excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar avaliação:', error);
    return res.status(500).json({ error: 'Erro ao deletar avaliação' });
  }
};
