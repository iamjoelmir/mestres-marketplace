import { Router } from 'express';
import {
  getAnuncios,
  getAnunciosAtivos,
  criarAnuncio,
  atualizarAnuncio,
  deletarAnuncio,
  toggleAnuncio,
  registrarVisualizacao,
  registrarClique,
  getMetricasAnuncio,
} from '../controllers/anuncioController';
import { authenticate, authorize } from '../middlewares/auth';
import { adminLimiter } from '../middlewares/rateLimiter';

const router = Router();

// Rotas públicas
router.get('/ativos', getAnunciosAtivos);
router.post('/:id/visualizacao', registrarVisualizacao);
router.post('/:id/clique', registrarClique);

// Rotas protegidas (apenas admin)
router.use(adminLimiter, authenticate, authorize('ADMIN'));

router.get('/', getAnuncios);
router.post('/', criarAnuncio);
router.put('/:id', atualizarAnuncio);
router.delete('/:id', deletarAnuncio);
router.put('/:id/toggle', toggleAnuncio);
router.get('/:id/metricas', getMetricasAnuncio);

export default router;
