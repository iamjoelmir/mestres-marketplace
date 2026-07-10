import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/database';

// Obter configuração
export const getConfiguracao = async (_req: AuthRequest, res: Response) => {
  try {
    let config = await prisma.configuracao.findFirst();

    if (!config) {
      // Criar configuração padrão se não existir
      config = await prisma.configuracao.create({
        data: {
          nomeProjeto: 'Mestres da Obra',
          corPrimaria: '#F97316',
          corSecundaria: '#FB923C',
          corRodape: '#1F2937',
          anunciosAtivos: false,
        },
      });
    }

    return res.json(config);
  } catch (error) {
    console.error('Erro ao buscar configuração:', error);
    return res.status(500).json({ error: 'Erro ao buscar configuração' });
  }
};

// Atualizar configuração (apenas admin)
export const atualizarConfiguracao = async (req: AuthRequest, res: Response) => {
  try {
    const {
      nomeProjeto,
      corPrimaria,
      corSecundaria,
      corRodape,
      logoUrl,
      faviconUrl,
      anunciosAtivos,
    } = req.body;

    let config = await prisma.configuracao.findFirst();

    if (!config) {
      config = await prisma.configuracao.create({
        data: {
          nomeProjeto,
          corPrimaria,
          corSecundaria,
          corRodape,
          logoUrl,
          faviconUrl,
          anunciosAtivos,
        },
      });
    } else {
      config = await prisma.configuracao.update({
        where: { id: config.id },
        data: {
          nomeProjeto,
          corPrimaria,
          corSecundaria,
          corRodape,
          logoUrl,
          faviconUrl,
          anunciosAtivos,
        },
      });
    }

    return res.json({
      message: 'Configuração atualizada com sucesso',
      config,
    });
  } catch (error) {
    console.error('Erro ao atualizar configuração:', error);
    return res.status(500).json({ error: 'Erro ao atualizar configuração' });
  }
};
