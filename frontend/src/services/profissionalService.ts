import api from '@/lib/api';
import type { SearchFilters, SearchResponse, PerfilProfissional } from '@/types';

export const profissionalService = {
  search: async (filters: SearchFilters): Promise<SearchResponse> => {
    const response = await api.get('/profissionais/search', { params: filters });
    return response.data;
  },

  getById: async (id: number): Promise<{ profissional: PerfilProfissional }> => {
    const response = await api.get(`/profissionais/${id}`);
    return response.data;
  },

  registrarContato: async (profissionalId: number, tipoContato: 'whatsapp' | 'ligacao') => {
    const response = await api.post('/profissionais/contato', {
      profissionalId,
      tipoContato,
    });
    return response.data;
  },

  updatePerfil: async (data: Partial<PerfilProfissional>) => {
    const response = await api.put('/profissionais/perfil', data);
    return response.data;
  },
};
