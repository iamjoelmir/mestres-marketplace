import { Router } from 'express';
import {
  getDashboardStats,
  aprovarProfissional,
  getProfissionaisPendentes,
  getProfissionais,
  getClientes,
  reprovarProfissional,
  toggleBloquearProfissional,
  toggleDestacarProfissional,
  excluirProfissional,
  toggleBloquearCliente,
  excluirCliente,
  deleteUser,
  createCategoria,
  getCategorias,
  updateCategoria,
  deleteCategoria,
  createBadge,
  atribuirBadge,
} from '../controllers/adminController';
import { authenticate, authorize } from '../middlewares/auth';
import { adminLimiter } from '../middlewares/rateLimiter';

const router = Router();

// Todas as rotas admin requerem autenticação e role ADMIN
router.use(adminLimiter, authenticate, authorize('ADMIN'));

// Dashboard
router.get('/stats', getDashboardStats);

// Profissionais
router.get('/profissionais/pendentes', getProfissionaisPendentes);
router.get('/profissionais', getProfissionais);
router.put('/profissionais/:id/aprovar', aprovarProfissional);
router.put('/profissionais/:id/reprovar', reprovarProfissional);
router.put('/profissionais/:id/bloquear', toggleBloquearProfissional);
router.put('/profissionais/:id/destacar', toggleDestacarProfissional);
router.delete('/profissionais/:id', excluirProfissional);

// Clientes
router.get('/clientes', getClientes);
router.put('/clientes/:id/bloquear', toggleBloquearCliente);
router.delete('/clientes/:id', excluirCliente);

// Usuários
router.delete('/usuarios/:id', deleteUser);

// Categorias
router.post('/categorias', createCategoria);
router.get('/categorias', getCategorias);
router.put('/categorias/:id', updateCategoria);
router.delete('/categorias/:id', deleteCategoria);

// Badges
router.post('/badges', createBadge);
router.post('/badges/atribuir', atribuirBadge);

export default router;
