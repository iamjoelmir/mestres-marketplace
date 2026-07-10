import { Router } from 'express';
import {
  getConfiguracao,
  atualizarConfiguracao,
} from '../controllers/configuracaoController';
import { authenticate, authorize } from '../middlewares/auth';
import { adminLimiter } from '../middlewares/rateLimiter';

const router = Router();

// Rota pública para obter configuração
router.get('/', getConfiguracao);

// Rota protegida para atualizar (apenas admin)
router.put('/', adminLimiter, authenticate, authorize('ADMIN'), atualizarConfiguracao);

export default router;
