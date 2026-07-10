import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/database';

export const getDashboardStats = async (_req: AuthRequest, res: Response) => {
  try {
    const [
      totalProfissionais,
      totalClientes,
      totalAvaliacoes,
      totalContatos,
      profissionaisPendentes,
    ] = await Promise.all([
      prisma.perfilProfissional.count({
        where: { statusAprovacao: 'APROVADO' },
      }),
      prisma.perfilCliente.count(),
      prisma.avaliacao.count(),
      prisma.contato.count(),
      prisma.perfilProfissional.count({
        where: { statusAprovacao: 'PENDENTE' },
      }),
    ]);

    // Profissionais mais clicados
    const maisProcurados = await prisma.perfilProfissional.findMany({
      orderBy: { scorePopularidade: 'desc' },
      take: 10,
      include: {
        profissoes: {
          include: {
            categoria: true,
          },
        },
      },
    });

    // Crescimento mensal (últimos 30 dias)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const novosProfissionais = await prisma.perfilProfissional.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    const novosClientes = await prisma.perfilCliente.count({
      where: {
        user: {
          createdAt: {
            gte: thirtyDaysAgo,
          },
        },
      },
    });

    return res.json({
      stats: {
        totalProfissionais,
        totalClientes,
        totalAvaliacoes,
        totalContatos,
        profissionaisPendentes,
        crescimentoMensal: {
          profissionais: novosProfissionais,
          clientes: novosClientes,
        },
      },
      maisProcurados,
    });
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
};

export const aprovarProfissional = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const profissional = await prisma.perfilProfissional.update({
      where: { id: parseInt(id) },
      data: { statusAprovacao: 'APROVADO' },
    });

    return res.json({
      message: 'Profissional aprovado com sucesso',
      profissional,
    });
  } catch (error) {
    console.error('Erro ao aprovar profissional:', error);
    return res.status(500).json({ error: 'Erro ao aprovar profissional' });
  }
};

export const bloquearProfissional = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const profissional = await prisma.perfilProfissional.update({
      where: { id: parseInt(id) },
      data: { statusAprovacao: 'BLOQUEADO' },
    });

    return res.json({
      message: 'Profissional bloqueado com sucesso',
      profissional,
    });
  } catch (error) {
    console.error('Erro ao bloquear profissional:', error);
    return res.status(500).json({ error: 'Erro ao bloquear profissional' });
  }
};

export const getProfissionaisPendentes = async (
  _req: AuthRequest,
  res: Response
) => {
  try {
    const profissionais = await prisma.perfilProfissional.findMany({
      where: { statusAprovacao: 'PENDENTE' },
      include: {
        user: {
          select: {
            email: true,
            telefone: true,
          },
        },
        profissoes: {
          include: {
            categoria: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ profissionais });
  } catch (error) {
    console.error('Erro ao buscar pendentes:', error);
    return res.status(500).json({ error: 'Erro ao buscar pendentes' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.user.delete({
      where: { id: parseInt(id) },
    });

    return res.json({ message: 'Usuário excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir usuário:', error);
    return res.status(500).json({ error: 'Erro ao excluir usuário' });
  }
};

// Categorias
export const createCategoria = async (req: AuthRequest, res: Response) => {
  try {
    const { nome, descricao } = req.body;

    const categoria = await prisma.categoria.create({
      data: {
        nome,
        descricao,
      },
    });

    return res.status(201).json({
      message: 'Categoria criada com sucesso',
      categoria,
    });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Categoria já existe' });
    }
    console.error('Erro ao criar categoria:', error);
    return res.status(500).json({ error: 'Erro ao criar categoria' });
  }
};

export const getCategorias = async (_req: AuthRequest, res: Response) => {
  try {
    const categorias = await prisma.categoria.findMany({
      where: { ativo: true },
      include: {
        _count: {
          select: { profissionais: true },
        },
      },
    });

    return res.json({ categorias });
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    return res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
};

export const updateCategoria = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { nome, descricao, ativo } = req.body;

    const categoria = await prisma.categoria.update({
      where: { id: parseInt(id) },
      data: { nome, descricao, ativo },
    });

    return res.json({
      message: 'Categoria atualizada com sucesso',
      categoria,
    });
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);
    return res.status(500).json({ error: 'Erro ao atualizar categoria' });
  }
};

export const deleteCategoria = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    await prisma.categoria.delete({
      where: { id: parseInt(id) },
    });

    return res.json({ message: 'Categoria excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir categoria:', error);
    return res.status(500).json({ error: 'Erro ao excluir categoria' });
  }
};

// Badges
export const createBadge = async (req: AuthRequest, res: Response) => {
  try {
    const { nome, descricao, icone, cor } = req.body;

    const badge = await prisma.badge.create({
      data: { nome, descricao, icone, cor },
    });

    return res.status(201).json({
      message: 'Badge criado com sucesso',
      badge,
    });
  } catch (error) {
    console.error('Erro ao criar badge:', error);
    return res.status(500).json({ error: 'Erro ao criar badge' });
  }
};

export const atribuirBadge = async (req: AuthRequest, res: Response) => {
  try {
    const { profissionalId, badgeId, dataFim } = req.body;

    const badgeProfissional = await prisma.badgeProfissional.create({
      data: {
        profissionalId: parseInt(profissionalId),
        badgeId: parseInt(badgeId),
        dataFim: dataFim ? new Date(dataFim) : undefined,
      },
    });

    return res.json({
      message: 'Badge atribuído com sucesso',
      badgeProfissional,
    });
  } catch (error) {
    console.error('Erro ao atribuir badge:', error);
    return res.status(500).json({ error: 'Erro ao atribuir badge' });
  }
};

export const getProfissionais = async (_req: AuthRequest, res: Response) => {
  try {
    const profissionais = await prisma.perfilProfissional.findMany({
      include: {
        user: {
          select: {
            email: true,
            createdAt: true,
          },
        },
        profissoes: {
          include: {
            categoria: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.json(profissionais);
  } catch (error) {
    console.error('Erro ao buscar profissionais:', error);
    return res.status(500).json({ error: 'Erro ao buscar profissionais' });
  }
};

export const getClientes = async (_req: AuthRequest, res: Response) => {
  try {
    const clientes = await prisma.perfilCliente.findMany({
      include: {
        user: {
          select: {
            email: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        userId: 'desc',
      },
    });

    return res.json(clientes);
  } catch (error) {
    console.error('Erro ao buscar clientes:', error);
    return res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
};

export const reprovarProfissional = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const profissional = await prisma.perfilProfissional.update({
      where: { id: parseInt(id) },
      data: {
        statusAprovacao: 'BLOQUEADO',
      },
    });

    return res.json({ message: 'Profissional reprovado', profissional });
  } catch (error) {
    console.error('Erro ao reprovar profissional:', error);
    return res.status(500).json({ error: 'Erro ao reprovar profissional' });
  }
};

// Bloquear/Desbloquear Profissional
export const toggleBloquearProfissional = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { bloquear } = req.body;

    const profissional = await prisma.perfilProfissional.update({
      where: { id: parseInt(id) },
      data: { bloqueado: bloquear },
    });

    return res.json({
      message: `Profissional ${bloquear ? 'bloqueado' : 'desbloqueado'} com sucesso`,
      profissional,
    });
  } catch (error) {
    console.error('Erro ao bloquear/desbloquear profissional:', error);
    return res.status(500).json({ error: 'Erro ao bloquear/desbloquear profissional' });
  }
};

// Destacar/Remover Destaque Profissional
export const toggleDestacarProfissional = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { destacar } = req.body;

    const profissional = await prisma.perfilProfissional.update({
      where: { id: parseInt(id) },
      data: { emDestaque: destacar },
    });

    return res.json({
      message: `Profissional ${destacar ? 'destacado' : 'removido dos destaques'} com sucesso`,
      profissional,
    });
  } catch (error) {
    console.error('Erro ao destacar profissional:', error);
    return res.status(500).json({ error: 'Erro ao destacar profissional' });
  }
};

// Excluir Profissional
export const excluirProfissional = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Buscar profissional para obter userId
    const profissional = await prisma.perfilProfissional.findUnique({
      where: { id: parseInt(id) },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Profissional não encontrado' });
    }

    // Excluir usuário (cascade excluirá o perfil)
    await prisma.user.delete({
      where: { id: profissional.userId },
    });

    return res.json({ message: 'Profissional excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir profissional:', error);
    return res.status(500).json({ error: 'Erro ao excluir profissional' });
  }
};

// Bloquear/Desbloquear Cliente
export const toggleBloquearCliente = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { bloquear } = req.body;

    const cliente = await prisma.perfilCliente.update({
      where: { id: parseInt(id) },
      data: { bloqueado: bloquear },
    });

    return res.json({
      message: `Cliente ${bloquear ? 'bloqueado' : 'desbloqueado'} com sucesso`,
      cliente,
    });
  } catch (error) {
    console.error('Erro ao bloquear/desbloquear cliente:', error);
    return res.status(500).json({ error: 'Erro ao bloquear/desbloquear cliente' });
  }
};

// Excluir Cliente
export const excluirCliente = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Buscar cliente para obter userId
    const cliente = await prisma.perfilCliente.findUnique({
      where: { id: parseInt(id) },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    // Excluir usuário (cascade excluirá o perfil)
    await prisma.user.delete({
      where: { id: cliente.userId },
    });

    return res.json({ message: 'Cliente excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir cliente:', error);
    return res.status(500).json({ error: 'Erro ao excluir cliente' });
  }
};

