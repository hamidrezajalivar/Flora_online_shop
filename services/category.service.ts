import { apiClient } from './apiClient';
import type { Category } from '@/types/flora';

export const categoryService = {
  async list(): Promise<Category[]> {
    const response = await apiClient.get<{ categories: Category[] }>('/categories');
    return response.data.categories;
  },
};
