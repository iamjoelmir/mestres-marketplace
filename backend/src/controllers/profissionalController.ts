import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/database';
import { calculatePopularityScore } from '../utils/ranking';

export const searchProfissionais = async (req: AuthRequest, res: Response) => {
  try {
    const {
      cidade,
      regiao,
      categoriaId,
      tipoObra,
      valorMaximo,
      avaliacaoMinima,
      apenasDisponiveis,
      orderBy = 'popularidade',
      page = 1,
      limit = 20,
      busca,
    } = req.query;

    // Construir filtros
    const where: any = {
      statusAprovacao: 'APROVADO',
    };

    if (cidade) where.cidade = cidade as string;
    if (regiao) where.regiao = regiao as string;
    if (valorMaximo) where.valorDiaria = { lte: parseFloat(valorMaximo as string) };
    if (avaliacaoMinima) where.mediaAvaliacoes = { gte: parseFloat(avaliacaoMinima as string) };
    if (apenasDisponiveis) where.disponibilidade = 'DISPONIVEL';
    if (busca) where.nome = { contains: busca as string };

    if (categoriaId) {
      where.profissoes = {
        some: {
          categoriaId: parseInt(categoriaId as string),
        },
      };
    }

    if (tipoObra) {
      where.tiposObra = {
        some: {
          tipoObra: tipoObra as string,
        },
      };
    }

    // Ordenação
    let orderByClause: any = {};
    switch (orderBy) {
      case 'popularidade':
        orderByClause = { scorePopularidade: 'desc' };
        break;
      case 'avaliacao':
        orderByClause = { mediaAvaliacoes: 'desc' };
        break;
      case 'preco':
        orderByClause = { valorDiaria: 'asc' };
        break;
      case 'recentes':
        orderByClause = { createdAt: 'desc' };
        break;
      default:
        orderByClause = { scorePopularidade: 'desc' };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [profissionais, total] = await Promise.all([
      prisma.perfilProfissional.findMany({
        where,
        orderBy: orderByClause,
        skip,
        take: Number(limit),
        include: {
          profissoes: {
            include: {
              categoria: true,
            },
          },
          tiposObra: true,
          badges: {
            where: {
              dataFim: null,
            },
            include: {
              badge: true,
            },
          },
        },
      }),
      prisma.perfilProfissional.count({ where }),
    ]);

    return res.json({
      profissionais,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    console.error('Erro ao buscar profissionais:', error);
    return res.status(500).json({ error: 'Erro ao buscar profissionais' });
  }
};

export const getProfissionalById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const profissional = await prisma.perfilProfissional.findUnique({
      where: { id: parseInt(id) },
      include: {
        profissoes: {
          include: {
            categoria: true,
          },
        },
        tiposObra: true,
        portfolio: {
          orderBy: { ordem: 'asc' },
        },
        avaliacoes: {
          include: {
            cliente: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        badges: {
          where: {
            dataFim: null,
          },
          include: {
            badge: true,
          },
        },
      },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Profissional não encontrado' });
    }

    // Incrementar visualizações
    await prisma.perfilProfissional.update({
      where: { id: parseInt(id) },
      data: {
        totalVisualizacoes: {
          increment: 1,
        },
      },
    });

    return res.json({ profissional });
  } catch (error) {
    console.error('Erro ao buscar profissional:', error);
    return res.status(500).json({ error: 'Erro ao buscar profissional' });
  }
};

export const registrarContato = async (req: AuthRequest, res: Response) => {
  try {
    const { profissionalId, tipoContato } = req.body;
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

    // Registrar contato
    await prisma.contato.create({
      data: {
        clienteId: cliente.id,
        profissionalId: parseInt(profissionalId),
        tipoContato,
      },
    });

    // Atualizar métricas do profissional
    const updateData: any = {
      totalContatos: { increment: 1 },
    };

    if (tipoContato === 'whatsapp') {
      updateData.totalWhatsappCliques = { increment: 1 };
    } else if (tipoContato === 'ligacao') {
      updateData.totalLigacoes = { increment: 1 };
    }

    const profissional = await prisma.perfilProfissional.update({
      where: { id: parseInt(profissionalId) },
      data: updateData,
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

    // Registrar log de ranking
    await prisma.rankingLog.create({
      data: {
        profissionalId: parseInt(profissionalId),
        score: novoScore,
      },
    });

    return res.json({ message: 'Contato registrado com sucesso' });
  } catch (error) {
    console.error('Erro ao registrar contato:', error);
    return res.status(500).json({ error: 'Erro ao registrar contato' });
  }
};

export const updateProfissional = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const profissional = await prisma.perfilProfissional.findUnique({
      where: { userId },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Profissional não encontrado' });
    }

    const {
      nome,
      fotoPerfil,
      cidade,
      estado,
      regiao,
      valorDiaria,
      valorMetroQuadrado,
      telefoneWhatsApp,
      aceitaLigacao,
      disponibilidade,
      instagram,
      facebook,
      descricao,
      historiaProfissional,
      anosExperiencia,
      cnpj,
      categorias, // Array de IDs de categorias
    } = req.body;

    // Validar número de categorias (máximo 3)
    if (categorias && Array.isArray(categorias) && categorias.length > 3) {
      return res.status(400).json({ error: 'Você pode selecionar no máximo 3 categorias' });
    }

    await prisma.perfilProfissional.update({
      where: { id: profissional.id },
      data: {
        nome,
        fotoPerfil,
        cidade,
        estado,
        regiao,
        valorDiaria: valorDiaria ? parseFloat(valorDiaria) : undefined,
        valorMetroQuadrado: valorMetroQuadrado
          ? parseFloat(valorMetroQuadrado)
          : undefined,
        telefoneWhatsApp,
        aceitaLigacao,
        disponibilidade,
        instagram,
        facebook,
        descricao,
        historiaProfissional,
        anosExperiencia: anosExperiencia ? parseInt(anosExperiencia) : undefined,
        cnpj,
      },
    });

    // Atualizar categorias se fornecidas
    if (categorias && Array.isArray(categorias)) {
      // Remover categorias antigas
      await prisma.profissaoProfissional.deleteMany({
        where: { profissionalId: profissional.id },
      });

      // Adicionar novas categorias
      if (categorias.length > 0) {
        await prisma.profissaoProfissional.createMany({
          data: categorias.map((categoriaId: number, index: number) => ({
            profissionalId: profissional.id,
            categoriaId: parseInt(String(categoriaId)),
            principal: index === 0, // Primeira categoria é a principal
          })),
        });
      }
    }

    // Buscar perfil atualizado com categorias
    const perfilAtualizado = await prisma.perfilProfissional.findUnique({
      where: { id: profissional.id },
      include: {
        profissoes: {
          include: {
            categoria: true,
          },
        },
      },
    });

    return res.json({
      message: 'Perfil atualizado com sucesso',
      profissional: perfilAtualizado,
    });
  } catch (error) {
    console.error('Erro ao atualizar profissional:', error);
    return res.status(500).json({ error: 'Erro ao atualizar perfissional' });
  }
};

// Obter perfil completo do profissional
export const getPerfil = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const profissional = await prisma.perfilProfissional.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            email: true,
          },
        },
        profissoes: {
          include: {
            categoria: true,
          },
        },
        portfolio: {
          orderBy: {
            ordem: 'asc',
          },
        },
        avaliacoes: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
          include: {
            cliente: {
              select: {
                nome: true,
              },
            },
          },
        },
      },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    // Calcular estatísticas
    const contatos = await prisma.contato.count({
      where: { profissionalId: profissional.id },
    });

    const visualizacoes = profissional.scorePopularidade || 0;

    return res.json({
      ...profissional,
      visualizacoes,
      contatos,
      totalAvaliacoes: profissional.totalAvaliacoes,
      mediaAvaliacoes: profissional.mediaAvaliacoes,
    });
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    return res.status(500).json({ error: 'Erro ao buscar perfil' });
  }
};

// Adicionar item ao portfólio
export const adicionarPortfolio = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const profissional = await prisma.perfilProfissional.findUnique({
      where: { userId },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    const { titulo, descricao, imagemUrl } = req.body;

    // Obter a próxima ordem
    const ultimoItem = await prisma.portfolioImagem.findFirst({
      where: { profissionalId: profissional.id },
      orderBy: { ordem: 'desc' },
    });

    const ordem = ultimoItem ? ultimoItem.ordem + 1 : 0;

    const item = await prisma.portfolioImagem.create({
      data: {
        profissionalId: profissional.id,
        url: imagemUrl || '',
        descricao: `${titulo} - ${descricao}`,
        ordem,
      },
    });

    return res.json({
      message: 'Item adicionado ao portfólio',
      item,
    });
  } catch (error) {
    console.error('Erro ao adicionar portfolio:', error);
    return res.status(500).json({ error: 'Erro ao adicionar item ao portfólio' });
  }
};

// Remover item do portfólio
export const removerPortfolio = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const itemId = parseInt(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const profissional = await prisma.perfilProfissional.findUnique({
      where: { userId },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    // Verificar se o item pertence ao profissional
    const item = await prisma.portfolioImagem.findFirst({
      where: {
        id: itemId,
        profissionalId: profissional.id,
      },
    });

    if (!item) {
      return res.status(404).json({ error: 'Item não encontrado' });
    }

    await prisma.portfolioImagem.delete({
      where: { id: itemId },
    });

    return res.json({ message: 'Item removido do portfólio' });
  } catch (error) {
    console.error('Erro ao remover portfolio:', error);
    return res.status(500).json({ error: 'Erro ao remover item do portfólio' });
  }
};

// Atualizar experiência
export const atualizarExperiencia = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    const profissional = await prisma.perfilProfissional.findUnique({
      where: { userId },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Perfil não encontrado' });
    }

    const {
      descricaoProfissional,
      anosExperiencia,
      certificacoes,
      areasAtuacao,
      diferenciais,
    } = req.body;

    // Construir descrição completa
    let historiaProfissional = descricaoProfissional;
    if (certificacoes) {
      historiaProfissional += `\n\nCertificações: ${certificacoes}`;
    }
    if (areasAtuacao) {
      historiaProfissional += `\n\nÁreas de Atuação: ${areasAtuacao}`;
    }
    if (diferenciais) {
      historiaProfissional += `\n\nDiferenciais: ${diferenciais}`;
    }

    const updated = await prisma.perfilProfissional.update({
      where: { id: profissional.id },
      data: {
        historiaProfissional,
        anosExperiencia: anosExperiencia ? parseInt(anosExperiencia) : undefined,
        descricao: descricaoProfissional,
      },
    });

    return res.json({
      message: 'Experiência atualizada com sucesso',
      profissional: updated,
    });
  } catch (error) {
    console.error('Erro ao atualizar experiência:', error);
    return res.status(500).json({ error: 'Erro ao atualizar experiência' });
  }
};

// Upload de foto de perfil
export const uploadFoto = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Não autenticado' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado' });
    }

    const profissional = await prisma.perfilProfissional.findUnique({
      where: { userId },
    });

    if (!profissional) {
      return res.status(404).json({ error: 'Profissional não encontrado' });
    }

    // Gerar URL da foto
    const fotoUrl = `/uploads/${req.file.filename}`;

    // Atualizar foto no banco
    await prisma.perfilProfissional.update({
      where: { id: profissional.id },
      data: {
        fotoPerfil: fotoUrl,
      },
    });

    return res.json({
      message: 'Foto atualizada com sucesso',
      fotoPerfil: fotoUrl,
    });
  } catch (error) {
    console.error('Erro ao fazer upload da foto:', error);
    return res.status(500).json({ error: 'Erro ao fazer upload da foto' });
  }
};
