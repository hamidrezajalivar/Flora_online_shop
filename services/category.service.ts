import { apiClient } from './apiClient';
import type {
  Category,
  LazyCategoriesQueryParams,
  PaginatedResponse,
} from '@/types/flora';

export interface LazyCategoriesLoaderState {
  items: Category[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  message?: string;
  hasLoadedOnce: boolean;
}

export interface LazyCategoriesLoader {
  loadNext: (signal?: AbortSignal) => Promise<LazyCategoriesLoaderState>;
  reset: (nextOptions?: { pageSize?: number; includeDeleted?: boolean }) => void;
  getState: () => LazyCategoriesLoaderState;
  hasMore: () => boolean;
}

function mergeUniqueCategories(existing: Category[], incoming: Category[]): Category[] {
  if (existing.length === 0) return incoming;
  const seen = new Set(existing.map((item) => item.id));
  const merged = [...existing];
  for (const cat of incoming) {
    if (!seen.has(cat.id)) {
      seen.add(cat.id);
      merged.push(cat);
    }
  }
  return merged;
}

export const categoryService = {
  async list(signal?: AbortSignal): Promise<Category[]> {
    const response = await apiClient.get<{ categories: Category[]; items?: Category[] }>(
      '/categories',
      { signal }
    );
    return response.data.categories ?? response.data.items ?? [];
  },

  /**
   * Fetches a single lazy page from GET /categories using 0-based pageNo and pageSize
   * matching the Spring Boot Swagger pagination contract.
   */
  async fetchCategoriesPage(
    params: LazyCategoriesQueryParams,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Category>> {
    const { pageNo, pageSize = 20, includeDeleted = false } = params;
    const response = await apiClient.get<PaginatedResponse<Category>>('/categories', {
      params: {
        pageNo: Math.max(0, Math.floor(pageNo)),
        pageSize: Math.min(50, Math.max(1, Math.floor(pageSize))),
        ...(includeDeleted ? { includeDeleted: 'true' } : {}),
      },
      signal,
    });
    return response.data;
  },

  /**
   * Creates a stateful lazy loader that fetches /categories page-by-page on demand
   * (pageNo = 0, 1, 2, ...) and stops automatically once `last === true`.
   */
  createLazyCategoriesLoader(
    initialOptions: { pageSize?: number; includeDeleted?: boolean } = {}
  ): LazyCategoriesLoader {
    let activeOptions = { ...initialOptions };
    let inFlight: Promise<LazyCategoriesLoaderState> | null = null;
    let state: LazyCategoriesLoaderState = {
      items: [],
      pageNo: -1,
      pageSize: initialOptions.pageSize ?? 20,
      totalElements: 0,
      totalPages: 0,
      last: false,
      hasLoadedOnce: false,
    };

    const hasMore = () => !state.hasLoadedOnce || !state.last;

    const loadNext = async (signal?: AbortSignal): Promise<LazyCategoriesLoaderState> => {
      if (state.hasLoadedOnce && state.last) {
        return state;
      }
      if (inFlight) {
        return inFlight;
      }

      const nextPageNo = state.hasLoadedOnce ? state.pageNo + 1 : 0;

      inFlight = (async () => {
        const page = await categoryService.fetchCategoriesPage(
          {
            pageNo: nextPageNo,
            pageSize: state.pageSize,
            includeDeleted: activeOptions.includeDeleted,
          },
          signal
        );

        state = {
          items: mergeUniqueCategories(state.items, page.items),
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

    const reset = (nextOptions?: { pageSize?: number; includeDeleted?: boolean }) => {
      if (nextOptions) {
        activeOptions = { ...nextOptions };
      }
      inFlight = null;
      state = {
        items: [],
        pageNo: -1,
        pageSize: activeOptions.pageSize ?? 20,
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
};
