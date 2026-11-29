import { apiClient } from './apiClient';
import type {
  BackendProductDto,
  BackendProductRequestDto,
  LazyProductsQueryParams,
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

export interface ProductDetailPostResponse extends BackendProductDto {
  product: Product;
}

export interface LazyProductsLoaderState {
  items: Product[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  message?: string;
  hasLoadedOnce: boolean;
}

export interface LazyProductsLoader {
  loadNext: (signal?: AbortSignal) => Promise<LazyProductsLoaderState>;
  reset: (nextFilters?: Omit<ProductFilterParams, 'page' | 'pageNo'>) => void;
  getState: () => LazyProductsLoaderState;
  hasMore: () => boolean;
}

function mergeUniqueProducts(existing: Product[], incoming: Product[]): Product[] {
  if (existing.length === 0) return incoming;
  const seen = new Set(existing.map((item) => item.id));
  const merged = [...existing];
  for (const product of incoming) {
    if (!seen.has(product.id)) {
      seen.add(product.id);
      merged.push(product);
    }
  }
  return merged;
}

export const productService = {
  async list(
    params: ProductFilterParams = {},
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Product>> {
    const response = await apiClient.get<PaginatedResponse<Product>>('/products', {
      params,
      signal,
    });
    return response.data;
  },

  /**
   * Fetches a single lazy page from GET /products using 0-based pageNo and pageSize
   * matching the Spring Boot Swagger pagination contract.
   */
  async fetchProductsPage(
    params: LazyProductsQueryParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Product>> {
    const { pageNo, pageSize = 6, ...filters } = params;
    const response = await apiClient.get<PaginatedResponse<Product>>('/products', {
      params: {
        ...filters,
        pageNo: Math.max(0, Math.floor(pageNo)),
        pageSize: Math.min(50, Math.max(1, Math.floor(pageSize))),
      },
      signal,
    });
    return response.data;
  },

  /**
   * Fetches product details via POST /products matching the Swagger contract:
   * Request: { productName, productPrice, productCount, productDescription, categoryId }
   * Response: { productId, productName, productPrice, productCount, productDescription, categoryId, categoryName, imageUrl, product }
   */
  async fetchProductDetails(
    payload: BackendProductRequestDto,
    signal?: AbortSignal
  ): Promise<ProductDetailPostResponse> {
    const response = await apiClient.post<ProductDetailPostResponse>(
      '/products',
      payload,
      { signal }
    );
    return response.data;
  },

  /**
   * Creates a stateful lazy loader that fetches /products page-by-page on demand
   * (pageNo = 0, 1, 2, ...) and stops automatically once `last === true`.
   */
  createLazyProductsLoader(
    initialFilters: Omit<ProductFilterParams, 'page' | 'pageNo'> = {}
  ): LazyProductsLoader {
    let activeFilters = { ...initialFilters };
    let inFlight: Promise<LazyProductsLoaderState> | null = null;
    let state: LazyProductsLoaderState = {
      items: [],
      pageNo: -1,
      pageSize: initialFilters.pageSize ?? 6,
      totalElements: 0,
      totalPages: 0,
      last: false,
      hasLoadedOnce: false,
    };

    const hasMore = () => !state.hasLoadedOnce || !state.last;

    const loadNext = async (signal?: AbortSignal): Promise<LazyProductsLoaderState> => {
      if (state.hasLoadedOnce && state.last) {
        return state;
      }
      if (inFlight) {
        return inFlight;
      }

      const nextPageNo = state.hasLoadedOnce ? state.pageNo + 1 : 0;

      inFlight = (async () => {
        const page = await productService.fetchProductsPage(
          {
            ...activeFilters,
            pageNo: nextPageNo,
            pageSize: state.pageSize,
          },
          signal
        );

        state = {
          items: mergeUniqueProducts(state.items, page.items),
          pageNo: page.pageNo,
          pageSize: page.pageSize,
          totalElements: page.totalElements,
          totalPages: page.totalPages,
          last: page.last,
          message: page.message,
          hasLoadedOnce: true,
        };
        return state;
      })();

      try {
        return await inFlight;
      } finally {
        inFlight = null;
      }
    };

    const reset = (nextFilters?: Omit<ProductFilterParams, 'page' | 'pageNo'>) => {
      if (nextFilters) {
        activeFilters = { ...nextFilters };
      }
      inFlight = null;
      state = {
        items: [],
        pageNo: -1,
        pageSize: activeFilters.pageSize ?? 6,
        totalElements: 0,
        totalPages: 0,
        last: false,
        hasLoadedOnce: false,
      };
    };

    return {
      loadNext,
      reset,
      getState: () => state,
      hasMore,
    };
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
