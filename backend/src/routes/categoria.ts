import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /api/categorias - Rota pública para listar categorias
router.get('/', async (_req, res) => {
  try {
    const categorias = await prisma.categoria.findMany({
      orderBy: {
        nome: 'asc'
      }
    });
    
    res.json(categorias);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

export default router;
