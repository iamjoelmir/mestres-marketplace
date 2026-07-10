import { Router } from 'express';
import {
  createAvaliacao,
  responderAvaliacao,
  curtirAvaliacao,
  deleteAvaliacao,
} from '../controllers/avaliacaoController';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

router.post('/', authenticate, authorize('CLIENTE'), createAvaliacao);
router.post(
  '/responder',
  authenticate,
  authorize('PROFISSIONAL'),
  responderAvaliacao
);
router.post('/curtir', authenticate, curtirAvaliacao);
router.delete('/:id', authenticate, deleteAvaliacao);

export default router;
