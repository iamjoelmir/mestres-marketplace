import { Router } from 'express';
import authRoutes from './auth';
import profissionalRoutes from './profissional';
import avaliacaoRoutes from './avaliacao';
import clienteRoutes from './cliente';
import adminRoutes from './admin';
import configuracaoRoutes from './configuracao';
import anuncioRoutes from './anuncio';
import categoriaRoutes from './categoria';

const router = Router();

router.use('/auth', authRoutes);
router.use('/profissionais', profissionalRoutes);
router.use('/avaliacoes', avaliacaoRoutes);
router.use('/clientes', clienteRoutes);
router.use('/admin', adminRoutes);
router.use('/configuracao', configuracaoRoutes);
router.use('/anuncios', anuncioRoutes);
router.use('/categorias', categoriaRoutes);

export default router;
