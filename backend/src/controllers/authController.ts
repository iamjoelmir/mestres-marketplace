import { Request, Response } from 'express';
import prisma from '../config/database';
import { hashPassword, comparePassword } from '../utils/password';
import { generateToken } from '../utils/jwt';

export const register = async (req: Request, res: Response) => {
  try {
    const { email, senha, telefone, role, nome, cidade, estado } = req.body;

    // Validação básica
    if (!email || !senha || !telefone || !role || !nome || !cidade || !estado) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

    // Verificar se usuário já existe
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    // Hash da senha
    const hashedPassword = await hashPassword(senha);

    // Criar usuário
    const user = await prisma.user.create({
      data: {
        email,
        senha: hashedPassword,
        telefone,
        role: role.toUpperCase(),
      },
    });

    // Criar perfil baseado no role
    if (role.toUpperCase() === 'CLIENTE') {
      await prisma.perfilCliente.create({
        data: {
          userId: user.id,
          nome,
          cidade,
          estado,
        },
      });
    } else if (role.toUpperCase() === 'PROFISSIONAL') {
      await prisma.perfilProfissional.create({
        data: {
          userId: user.id,
          nome,
          cidade,
          estado,
          regiao: req.body.regiao || cidade, // Usar cidade como padrão se região não for fornecida
          valorDiaria: parseFloat(req.body.valorDiaria) || 0,
          telefoneWhatsApp: telefone,
        },
      });
    }

    // Gerar token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return res.status(201).json({
      message: 'Usuário criado com sucesso',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Erro no registro:', error);
    return res.status(500).json({ error: 'Erro ao criar usuário' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    // Buscar usuário
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar senha
    const isValidPassword = await comparePassword(senha, user.senha);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    // Verificar se está ativo
    if (!user.ativo) {
      return res.status(403).json({ error: 'Conta desativada' });
    }

    // Gerar token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Erro no login:', error);
    return res.status(500).json({ error: 'Erro ao fazer login' });
  }
};

export const getProfile = async (req: any, res: Response) => {
  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        perfilCliente: true,
        perfilProfissional: {
          include: {
            profissoes: {
              include: {
                categoria: true,
              },
            },
            portfolio: true,
            badges: {
              include: {
                badge: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    return res.json({ user });
  } catch (error) {
    console.error('Erro ao buscar perfil:', error);
    return res.status(500).json({ error: 'Erro ao buscar perfil' });
  }
};
