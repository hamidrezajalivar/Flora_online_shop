import axios, { AxiosError, AxiosInstance } from 'axios';
import type { ApiError } from '@/types/flora';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/api';

export class FloraApiException extends Error {
  status: number;
  code: string;
  details?: Record<string, string>;

  constructor(error: ApiError) {
    super(error.message);
    this.name = 'FloraApiException';
    this.status = error.status;
    this.code = error.code;
    this.details = error.details;
  }
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  config.withCredentials = true;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ code?: string; message?: string; details?: Record<string, string> }>) => {
    const status = error.response?.status ?? 500;
    const code = error.response?.data?.code || (status === 401 ? 'UNAUTHORIZED' : 'NETWORK_ERROR');
    const message =
      error.response?.data?.message ||
      (status === 401
        ? 'نشست کاربری شما منقضی شده است. لطفاً دوباره وارد شوید.'
        : status === 403
          ? 'شما مجوز دسترسی به این بخش را ندارید.'
          : 'خطا در برقراری ارتباط با سرور. لطفاً دوباره تلاش کنید.');

    if (typeof window !== 'undefined' && (status === 401 || status === 403)) {
      const isAuthCheck = error.config?.url?.includes('/auth/me');
      const isLoginOrRegister =
        error.config?.url?.includes('/auth/login') ||
        error.config?.url?.includes('/auth/register');

      const currentPath = window.location.pathname;
      const isAuthRoute =
        currentPath === '/login' || currentPath === '/register' || currentPath === '/account';

      if (!isAuthCheck && !isLoginOrRegister && !isAuthRoute) {
        const redirectTo = `/login?next=${encodeURIComponent(currentPath + window.location.search)}`;
        window.dispatchEvent(
          new CustomEvent('flora:unauthorized', {
            detail: { status, message, redirectTo },
          })
        );
      }
    }

    return Promise.reject(
      new FloraApiException({
        status,
        code,
        message,
        details: error.response?.data?.details,
      })
    );
  }
);
