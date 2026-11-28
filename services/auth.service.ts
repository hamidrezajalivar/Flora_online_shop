import { apiClient } from './apiClient';
import type { User } from '@/types/flora';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export const authService = {
  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await apiClient.get<{ user: User | null }>('/auth/me');
      return response.data.user ?? null;
    } catch {
      return null;
    }
  },

  async login(payload: LoginPayload): Promise<User> {
    const response = await apiClient.post<{ user: User }>('/auth/login', payload);
    return response.data.user;
  },

  async register(payload: RegisterPayload): Promise<User> {
    const response = await apiClient.post<{ user: User }>('/auth/register', payload);
    return response.data.user;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },
};
