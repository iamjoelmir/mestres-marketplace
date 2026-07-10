import api from '@/lib/api';
import type { Categoria } from '@/types';

const categoriaService = {
  async getAll(): Promise<{ categorias: Categoria[] }> {
    const response = await api.get('/profissionais/categorias');
    return response.data;
  },
};

export default categoriaService;
