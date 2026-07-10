import { Router } from 'express';
import {
  searchProfissionais,
  getProfissionalById,
  registrarContato,
  updateProfissional,
  getPerfil,
  adicionarPortfolio,
  removerPortfolio,
  atualizarExperiencia,
  uploadFoto,
} from '../controllers/profissionalController';
import { getCategorias } from '../controllers/adminController';
import { authenticate, authorize } from '../middlewares/auth';
import { contactLimiter } from '../middlewares/rateLimiter';
import { uploadFotoPerfil } from '../middlewares/upload';

const router = Router();

// Rotas públicas
router.get('/categorias', getCategorias);
router.get('/search', searchProfissionais);
router.get('/:id', getProfissionalById);

// Rota de contato (qualquer usuário autenticado)
router.post('/contato', authenticate, contactLimiter, registrarContato);

// Rotas autenticadas - Profissional apenas
router.get('/perfil', authenticate, authorize('PROFISSIONAL'), getPerfil);
router.put('/perfil', authenticate, authorize('PROFISSIONAL'), updateProfissional);
router.post('/upload-foto', authenticate, authorize('PROFISSIONAL'), uploadFotoPerfil.single('foto'), uploadFoto);
router.post('/portfolio', authenticate, authorize('PROFISSIONAL'), adicionarPortfolio);
router.delete('/portfolio/:id', authenticate, authorize('PROFISSIONAL'), removerPortfolio);
router.put('/experiencia', authenticate, authorize('PROFISSIONAL'), atualizarExperiencia);

export default router;
