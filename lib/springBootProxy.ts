/**
 * Server-only bridge for the Java Spring Boot + Oracle REST API.
 * Set SPRING_BOOT_API_URL in the server environment (e.g. https://api.flora.ir/api/v1)
 * to route Next.js Route Handlers and Server Components to the Spring Boot backend.
 * When unset, FLORA falls back to isolated local seed data for development/preview.
 */

export function getSpringBootBaseUrl(): string | null {
  const url = process.env.SPRING_BOOT_API_URL?.trim();
  if (!url) return null;
  return url.replace(/\/+$/, '');
}

export function isSpringBootConfigured(): boolean {
  return Boolean(getSpringBootBaseUrl());
}

export interface SpringFetchOptions extends Omit<RequestInit, 'headers'> {
  headers?: Record<string, string>;
  bearerToken?: string;
  revalidateSeconds?: number;
  timeoutMs?: number;
}

export async function springBootFetch<T>(
  path: string,
  options: SpringFetchOptions = {}
): Promise<T> {
  const baseUrl = getSpringBootBaseUrl();
  if (!baseUrl) {
    throw new Error('SPRING_BOOT_API_URL is not configured.');
  }

  const {
    headers = {},
    bearerToken,
    revalidateSeconds,
    timeoutMs = 10000,
    ...rest
  } = options;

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
  } finally {
    clearTimeout(timer);
  }
}
