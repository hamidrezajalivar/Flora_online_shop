import { apiClient } from './apiClient';
import type { BlogPost } from '@/types/flora';

export const blogService = {
  async list(): Promise<BlogPost[]> {
    const response = await apiClient.get<{ posts: BlogPost[] }>('/blog');
    return response.data.posts;
  },
};
