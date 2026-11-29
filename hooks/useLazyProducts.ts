'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PaginatedResponse, Product, SortOption } from '@/types/flora';
import { productService } from '@/services/product.service';

export interface UseLazyProductsOptions {
  initialData?: PaginatedResponse<Product>;
  search?: string;
  category?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  inStockOnly?: boolean;
  sortBy?: SortOption;
  pageSize?: number;
  /** When false, skips automatic fetching on filter mount until loadMore/refresh is triggered. */
  enabled?: boolean;
  /** Enables automatic IntersectionObserver loading when sentinelRef enters viewport. */
  autoLoadOnScroll?: boolean;
}

export interface UseLazyProductsResult {
  items: Product[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  hasMore: boolean;
  message?: string;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  sentinelRef: React.RefObject<HTMLDivElement | null>;
}

function mergeUniqueProducts(existing: Product[], incoming: Product[]): Product[] {
  if (existing.length === 0) return incoming;
  const seen = new Set(existing.map((item) => item.id));
  const next = [...existing];
  for (const product of incoming) {
    if (!seen.has(product.id)) {
      seen.add(product.id);
      next.push(product);
    }
  }
  return next;
}

function isCanceledError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { name?: string; code?: string };
  return candidate.name === 'CanceledError' || candidate.name === 'AbortError' || candidate.code === 'ERR_CANCELED';
}

export function useLazyProducts(options: UseLazyProductsOptions): UseLazyProductsResult {
  const {
    initialData,
    search = '',
    category = 'all',
    minPrice = null,
    maxPrice = null,
    inStockOnly = false,
    sortBy = 'popular',
    pageSize = 6,
    enabled = true,
    autoLoadOnScroll = true,
  } = options;

  const [items, setItems] = useState<Product[]>(initialData?.items ?? []);
  const [pageNo, setPageNo] = useState<number>(initialData?.pageNo ?? 0);
  const [totalElements, setTotalElements] = useState<number>(
    initialData?.totalElements ?? initialData?.total ?? 0
  );
  const [totalPages, setTotalPages] = useState<number>(initialData?.totalPages ?? 1);
  const [last, setLast] = useState<boolean>(initialData?.last ?? false);
  const [message, setMessage] = useState<string | undefined>(initialData?.message);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef<boolean>(false);
  const hasHydratedInitialRef = useRef<boolean>(Boolean(initialData));

  const queryKey = JSON.stringify({
    search: search.trim(),
    category,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
    pageSize,
  });
  const initialQueryKeyRef = useRef<string>(queryKey);

  const fetchPage = useCallback(
    async (targetPageNo: number, mode: 'replace' | 'append') => {
      if (mode === 'append' && isFetchingRef.current) return;

      if (mode === 'replace' && abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      isFetchingRef.current = true;

      if (mode === 'replace') {
        setIsLoading(true);
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      try {
        const result = await productService.fetchProductsPage(
          {
            search: search.trim() || undefined,
            category,
            minPrice: minPrice ?? undefined,
            maxPrice: maxPrice ?? undefined,
            inStockOnly,
            sortBy,
            pageNo: targetPageNo,
            pageSize,
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        setItems((prev) =>
          mode === 'append' ? mergeUniqueProducts(prev, result.items) : result.items
        );
        setPageNo(result.pageNo);
        setTotalElements(result.totalElements);
        setTotalPages(result.totalPages);
        setLast(result.last);
        setMessage(result.message);
      } catch (err) {
        if (isCanceledError(err) || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'خطا در دریافت محصولات.');
      } finally {
        if (abortControllerRef.current === controller) {
          isFetchingRef.current = false;
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [search, category, minPrice, maxPrice, inStockOnly, sortBy, pageSize]
  );

  // Reset and lazily fetch pageNo = 0 whenever filters change
  useEffect(() => {
    if (!enabled) return;

    // Skip redundant first fetch when SSR already provided matching pageNo = 0
    if (hasHydratedInitialRef.current && queryKey === initialQueryKeyRef.current) {
      hasHydratedInitialRef.current = false;
      return;
    }

    hasHydratedInitialRef.current = false;
    void fetchPage(0, 'replace');

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [enabled, queryKey, fetchPage]);

  const hasMore = !last && items.length < totalElements;

  const loadMore = useCallback(async () => {
    if (!enabled || isLoading || isLoadingMore || !hasMore) return;
    await fetchPage(pageNo + 1, 'append');
  }, [enabled, isLoading, isLoadingMore, hasMore, fetchPage, pageNo]);

  const refresh = useCallback(async () => {
    await fetchPage(0, 'replace');
  }, [fetchPage]);

  // Automatic viewport lazy-loading via IntersectionObserver
  useEffect(() => {
    if (!enabled || !autoLoadOnScroll || !hasMore || isLoading || isLoadingMore) {
      return;
    }

    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      { rootMargin: '220px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, autoLoadOnScroll, hasMore, isLoading, isLoadingMore, loadMore]);

  return {
    items,
    pageNo,
    pageSize,
    totalElements,
    totalPages,
    last,
    hasMore,
    message,
    isLoading,
    isLoadingMore,
    error,
    loadMore,
    refresh,
    sentinelRef,
  };
}
