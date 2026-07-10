import api from '@/lib/api';
import type { Categoria, Badge } from '@/types';

export const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  getProfissionaisPendentes: async () => {
    const response = await api.get('/admin/profissionais/pendentes');
    return response.data;
  },

  aprovarProfissional: async (id: number) => {
    const response = await api.put(`/admin/profissionais/${id}/aprovar`);
    return response.data;
  },

  bloquearProfissional: async (id: number) => {
    const response = await api.put(`/admin/profissionais/${id}/bloquear`);
    return response.data;
  },

  deleteUser: async (id: number) => {
    const response = await api.delete(`/admin/usuarios/${id}`);
    return response.data;
  },

  // Categorias
  createCategoria: async (nome: string, descricao?: string) => {
    const response = await api.post('/admin/categorias', { nome, descricao });
    return response.data;
  },

  getCategorias: async (): Promise<{ categorias: Categoria[] }> => {
    const response = await api.get('/admin/categorias');
    return response.data;
  },

  updateCategoria: async (id: number, data: Partial<Categoria>) => {
    const response = await api.put(`/admin/categorias/${id}`, data);
    return response.data;
  },

  deleteCategoria: async (id: number) => {
    const response = await api.delete(`/admin/categorias/${id}`);
    return response.data;
  },

  // Badges
  createBadge: async (data: Omit<Badge, 'id'>) => {
    const response = await api.post('/admin/badges', data);
    return response.data;
  },

  atribuirBadge: async (profissionalId: number, badgeId: number, dataFim?: string) => {
    const response = await api.post('/admin/badges/atribuir', {
      profissionalId,
      badgeId,
      dataFim,
    });
    return response.data;
  },
};
