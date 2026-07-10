import api from '@/lib/api';

export const avaliacaoService = {
  create: async (profissionalId: number, estrelas: number, comentario?: string) => {
    const response = await api.post('/avaliacoes', {
      profissionalId,
      estrelas,
      comentario,
    });
    return response.data;
  },

  responder: async (avaliacaoId: number, resposta: string) => {
    const response = await api.post('/avaliacoes/responder', {
      avaliacaoId,
      resposta,
    });
    return response.data;
  },

  curtir: async (avaliacaoId: number) => {
    const response = await api.post('/avaliacoes/curtir', { avaliacaoId });
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/avaliacoes/${id}`);
    return response.data;
  },
};
