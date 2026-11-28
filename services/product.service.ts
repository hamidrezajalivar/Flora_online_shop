import { apiClient } from './apiClient';
import type {
  PaginatedResponse,
  Product,
  ProductFilterParams,
  ProductReview,
} from '@/types/flora';

export interface CreateReviewPayload {
  authorName: string;
  rating: number;
  comment: string;
}

export const productService = {
  async list(params: ProductFilterParams = {}): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<PaginatedResponse<Product>>('/products', {
      params,
    });
    return response.data;
  },

  async getByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) return [];
    const response = await apiClient.get<{ items: Product[] }>('/products', {
      params: { ids: ids.join(',') },
    });
    return response.data.items;
  },

  async getBySlug(slug: string): Promise<{ product: Product; related: Product[] }> {
    const response = await apiClient.get<{ product: Product; related: Product[] }>(
      `/products/${encodeURIComponent(slug)}`
    );
    return response.data;
  },

  async addReview(slug: string, payload: CreateReviewPayload): Promise<ProductReview> {
    const response = await apiClient.post<{ review: ProductReview }>(
      `/products/${encodeURIComponent(slug)}/reviews`,
      payload
    );
    return response.data.review;
  },
};
