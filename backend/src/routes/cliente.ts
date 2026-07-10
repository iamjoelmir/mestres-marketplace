import { Router } from 'express';
import {
  addFavorito,
  removeFavorito,
  getFavoritos,
  getContatos,
  getPerfil,
  atualizarPerfil,
  alterarSenha,
  getComentarios,
  removerComentario,
} from '../controllers/clienteController';
import { authenticate, authorize } from '../middlewares/auth';

const router = Router();

// Todas as rotas requerem autenticação como CLIENTE
router.use(authenticate);
router.use(authorize('CLIENTE'));

// Favoritos
router.post('/favoritos', addFavorito);
router.delete('/favoritos/:profissionalId', removeFavorito);
router.get('/favoritos', getFavoritos);

// Contatos
router.get('/contatos', getContatos);

// Perfil
router.get('/perfil', getPerfil);
router.put('/perfil', atualizarPerfil);
router.put('/alterar-senha', alterarSenha);

// Comentários
router.get('/comentarios', getComentarios);
router.delete('/comentarios/:id', removerComentario);

export default router;
