/**
 * Server-only bridge for the Java Spring Boot + Oracle REST API.
 * Set SPRING_BOOT_API_URL in the server environment (default for products: http://192.168.10.40:4000)
 * to route Next.js Route Handlers and Server Components to the Spring Boot backend.
 * When unreachable during development/preview, FLORA falls back to isolated local seed data.
 */

export const DEFAULT_BACKEND_BASE_URL = 'http://192.168.10.40:4000';

const UNREACHABLE_COOLDOWN_MS = 5000;
const unreachableUntilByOrigin = new Map<string, number>();

function normalizeBaseUrl(rawUrl: string | undefined): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return trimmed.replace(/\/+$/, '');
  } catch {
    return null;
  }
}

export function getSpringBootBaseUrl(): string | null {
  return normalizeBaseUrl(process.env.SPRING_BOOT_API_URL);
}

export function getProductsApiBaseUrl(): string {
  return getSpringBootBaseUrl() ?? DEFAULT_BACKEND_BASE_URL;
}

export function isSpringBootConfigured(): boolean {
  return Boolean(getSpringBootBaseUrl());
}

export interface SpringFetchOptions extends Omit<RequestInit, 'headers'> {
  baseUrl?: string;
  headers?: Record<string, string>;
  bearerToken?: string;
  revalidateSeconds?: number;
  timeoutMs?: number;
  bypassCircuitBreaker?: boolean;
}

export async function springBootFetch<T>(
  path: string,
  options: SpringFetchOptions = {}
): Promise<T> {
  const {
    baseUrl: baseUrlOverride,
    headers = {},
    bearerToken,
    revalidateSeconds,
    timeoutMs = 3000,
    bypassCircuitBreaker = false,
    ...rest
  } = options;

  const baseUrl = normalizeBaseUrl(baseUrlOverride) ?? getSpringBootBaseUrl();
  if (!baseUrl) {
    throw new Error('SPRING_BOOT_API_URL is not configured.');
  }

  if (
    process.env.NEXT_PHASE === 'phase-production-build' &&
    !process.env.SPRING_BOOT_API_URL?.trim() &&
    baseUrl === DEFAULT_BACKEND_BASE_URL
  ) {
    throw new Error('Skipping default LAN backend fetch during static build phase.');
  }

  if (!bypassCircuitBreaker) {
    const cooldownUntil = unreachableUntilByOrigin.get(baseUrl);
    if (cooldownUntil && Date.now() < cooldownUntil) {
      throw new Error('Backend temporarily unreachable (circuit open).');
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...headers,
  };

  if (bearerToken) {
    requestHeaders.Authorization = `Bearer ${bearerToken}`;
  }

  try {
    const response = await fetch(`${baseUrl}${normalizedPath}`, {
      ...rest,
      headers: requestHeaders,
      signal: controller.signal,
      ...(typeof revalidateSeconds === 'number'
        ? { next: { revalidate: revalidateSeconds } }
        : { cache: 'no-store' }),
    });

    unreachableUntilByOrigin.delete(baseUrl);

    if (!response.ok) {
      let message = `Spring Boot API error (${response.status})`;
      try {
        const errorBody = (await response.json()) as { message?: string };
        if (errorBody.message) message = errorBody.message;
      } catch {
        // Use default status message
      }
      const err = new Error(message) as Error & { status?: number };
      err.status = response.status;
      throw err;
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } catch (error) {
    const hasHttpStatus =
      typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      typeof (error as { status?: unknown }).status === 'number';
    if (!hasHttpStatus) {
      unreachableUntilByOrigin.set(baseUrl, Date.now() + UNREACHABLE_COOLDOWN_MS);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
