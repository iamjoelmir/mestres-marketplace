import api from '@/lib/api';
import type { LoginResponse, RegisterData } from '@/types';

export const authService = {
  register: async (data: RegisterData): Promise<LoginResponse> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (email: string, senha: string): Promise<LoginResponse> => {
    const response = await api.post('/auth/login', { email, senha });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
};
