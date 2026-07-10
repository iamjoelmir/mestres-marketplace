import api from '@/lib/api';
import type { Favorito, Contato } from '@/types';

export const clienteService = {
  addFavorito: async (profissionalId: number) => {
    const response = await api.post('/clientes/favoritos', { profissionalId });
    return response.data;
  },

  removeFavorito: async (profissionalId: number) => {
    const response = await api.delete(`/clientes/favoritos/${profissionalId}`);
    return response.data;
  },

  getFavoritos: async (): Promise<{ favoritos: Favorito[] }> => {
    const response = await api.get('/clientes/favoritos');
    return response.data;
  },

  getContatos: async (): Promise<{ contatos: Contato[] }> => {
    const response = await api.get('/clientes/contatos');
    return response.data;
  },
};
