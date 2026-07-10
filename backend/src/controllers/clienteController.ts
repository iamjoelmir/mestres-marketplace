import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/database';

export const addFavorito = async (req: AuthRequest, res: Response) => {
  try {
    const { profissionalId } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    const favorito = await prisma.favorito.create({
      data: {
        clienteId: cliente.id,
        profissionalId: parseInt(profissionalId),
      },
    });

    return res.json({
      message: 'Profissional adicionado aos favoritos',
      favorito,
    });
  } catch (error: any) {
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'Já está nos favoritos' });
    }
    console.error('Erro ao adicionar favorito:', error);
    return res.status(500).json({ error: 'Erro ao adicionar favorito' });
  }
};

export const removeFavorito = async (req: AuthRequest, res: Response) => {
  try {
    const { profissionalId } = req.params;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    await prisma.favorito.delete({
      where: {
        clienteId_profissionalId: {
          clienteId: cliente.id,
          profissionalId: parseInt(profissionalId),
        },
      },
    });

    return res.json({ message: 'Removido dos favoritos' });
  } catch (error) {
    console.error('Erro ao remover favorito:', error);
    return res.status(500).json({ error: 'Erro ao remover favorito' });
  }
};

export const getFavoritos = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
      include: {
        favoritos: {
          include: {
            profissional: {
              include: {
                profissoes: {
                  include: {
                    categoria: true,
                  },
                },
                badges: {
                  include: {
                    badge: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    return res.json({ favoritos: cliente.favoritos });
  } catch (error) {
    console.error('Erro ao buscar favoritos:', error);
    return res.status(500).json({ error: 'Erro ao buscar favoritos' });
  }
};

export const getContatos = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
      include: {
        contatos: {
          include: {
            profissional: {
              include: {
                profissoes: {
                  include: {
                    categoria: true,
                  },
                },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    return res.json({ contatos: cliente.contatos });
  } catch (error) {
    console.error('Erro ao buscar contatos:', error);
    return res.status(500).json({ error: 'Erro ao buscar contatos' });
  }
};

// Obter perfil do cliente
export const getPerfil = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            email: true,
          },
        },
      },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    return res.json({
      nome: cliente.nome,
      email: cliente.user.email,
      telefone: cliente.telefone,
      cidade: cliente.cidade,
      estado: cliente.estado,
    });
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    return res.status(500).json({ error: 'Erro ao buscar perfil' });
  }
};

// Atualizar perfil do cliente
export const atualizarPerfil = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    const { nome, telefone, cidade, estado } = req.body;

    const updated = await prisma.perfilCliente.update({
      where: { id: cliente.id },
      data: {
        nome,
        telefone,
        cidade,
        estado,
      },
    });

    return res.json({
      message: 'Perfil atualizado com sucesso',
      cliente: updated,
    });
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    return res.status(500).json({ error: 'Erro ao atualizar perfil' });
  }
};

// Alterar senha
export const alterarSenha = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const { senhaAtual, novaSenha } = req.body;

    if (!senhaAtual || !novaSenha) {
      return res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias' });
    }

    // Buscar usuário
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Verificar senha atual
    const bcrypt = require('bcrypt');
    const senhaValida = await bcrypt.compare(senhaAtual, user.senha);

    if (!senhaValida) {
      return res.status(401).json({ error: 'Senha atual incorreta' });
    }

    // Hash da nova senha
    const novaSenhaHash = await bcrypt.hash(novaSenha, 10);

    // Atualizar senha
    await prisma.user.update({
      where: { id: userId },
      data: {
        senha: novaSenhaHash,
      },
    });

    return res.json({ message: 'Senha alterada com sucesso' });
  } catch (error) {
    console.error('Erro ao alterar senha:', error);
    return res.status(500).json({ error: 'Erro ao alterar senha' });
  }
};

// Obter comentários do cliente
export const getComentarios = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    const comentarios = await prisma.avaliacao.findMany({
      where: { clienteId: cliente.id },
      orderBy: { createdAt: 'desc' },
      include: {
        profissional: {
          select: {
            id: true,
            nome: true,
          },
        },
      },
    });

    const comentariosFormatados = comentarios.map((c: any) => ({
      id: c.id,
      profissionalId: c.profissional.id,
      profissionalNome: c.profissional.nome,
      nota: c.estrelas,
      comentario: c.comentario,
      resposta: c.resposta,
      curtidas: c.curtidas,
      createdAt: c.createdAt,
    }));

    return res.json({ comentarios: comentariosFormatados });
  } catch (error) {
    console.error('Erro ao buscar comentários:', error);
    return res.status(500).json({ error: 'Erro ao buscar comentários' });
  }
};

// Remover comentário
export const removerComentario = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const comentarioId = parseInt(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const cliente = await prisma.perfilCliente.findUnique({
      where: { userId },
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }

    // Verificar se o comentário pertence ao cliente
    const comentario = await prisma.avaliacao.findFirst({
      where: {
        id: comentarioId,
        clienteId: cliente.id,
      },
    });

    if (!comentario) {
      return res.status(404).json({ error: 'Comentário não encontrado' });
    }

    await prisma.avaliacao.delete({
      where: { id: comentarioId },
    });

    return res.json({ message: 'Comentário removido com sucesso' });
  } catch (error) {
    console.error('Erro ao remover comentário:', error);
    return res.status(500).json({ error: 'Erro ao remover comentário' });
  }
};

