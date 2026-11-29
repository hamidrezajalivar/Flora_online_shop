'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Category, PaginatedResponse } from '@/types/flora';
import { categoryService } from '@/services/category.service';

export interface UseLazyCategoriesOptions {
  initialData?: PaginatedResponse<Category>;
  initialItems?: Category[];
  pageSize?: number;
  includeDeleted?: boolean;
  enabled?: boolean;
}

export interface UseLazyCategoriesResult {
  items: Category[];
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
}

function mergeUniqueCategories(existing: Category[], incoming: Category[]): Category[] {
  if (existing.length === 0) return incoming;
  const seen = new Set(existing.map((item) => item.id));
  const next = [...existing];
  for (const cat of incoming) {
    if (!seen.has(cat.id)) {
      seen.add(cat.id);
      next.push(cat);
    }
  }
  return next;
}

function isCanceledError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { name?: string; code?: string };
  return (
    candidate.name === 'CanceledError' ||
    candidate.name === 'AbortError' ||
    candidate.code === 'ERR_CANCELED'
  );
}

export function useLazyCategories(
  options: UseLazyCategoriesOptions = {}
): UseLazyCategoriesResult {
  const {
    initialData,
    initialItems,
    pageSize = 20,
    includeDeleted = false,
    enabled = true,
  } = options;

  const seedItems = initialData?.items ?? initialItems ?? [];
  const hasSeed = Boolean(initialData) || (initialItems !== undefined && initialItems.length > 0);

  const [items, setItems] = useState<Category[]>(seedItems);
  const [pageNo, setPageNo] = useState<number>(initialData?.pageNo ?? 0);
  const [totalElements, setTotalElements] = useState<number>(
    initialData?.totalElements ?? seedItems.length
  );
  const [totalPages, setTotalPages] = useState<number>(initialData?.totalPages ?? 1);
  const [last, setLast] = useState<boolean>(initialData?.last ?? hasSeed);
  const [message, setMessage] = useState<string | undefined>(initialData?.message);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef<boolean>(false);
  const hasHydratedSeedRef = useRef<boolean>(hasSeed);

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
        const result = await categoryService.fetchCategoriesPage(
          {
            pageNo: targetPageNo,
            pageSize,
            includeDeleted,
          },
          controller.signal
        );

        if (controller.signal.aborted) return;

        setItems((prev) =>
          mode === 'append' ? mergeUniqueCategories(prev, result.items) : result.items
        );
        setPageNo(result.pageNo);
        setTotalElements(result.totalElements);
        setTotalPages(result.totalPages);
        setLast(result.last);
        setMessage(result.message);
      } catch (err) {
        if (isCanceledError(err) || controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'خطا در دریافت دسته‌بندی‌ها.');
      } finally {
        if (abortControllerRef.current === controller) {
          isFetchingRef.current = false;
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [pageSize, includeDeleted]
  );

  useEffect(() => {
    if (!enabled) return;

    if (hasHydratedSeedRef.current) {
      hasHydratedSeedRef.current = false;
      return;
    }

    void fetchPage(0, 'replace');

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [enabled, fetchPage]);

  const hasMore = !last && items.length < totalElements;

  const loadMore = useCallback(async () => {
    if (!enabled || isLoading || isLoadingMore || !hasMore) return;
    await fetchPage(pageNo + 1, 'append');
  }, [enabled, isLoading, isLoadingMore, hasMore, fetchPage, pageNo]);

  const refresh = useCallback(async () => {
    await fetchPage(0, 'replace');
  }, [fetchPage]);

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
  };
}
