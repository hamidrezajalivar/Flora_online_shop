'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Provider } from 'react-redux';
import { makeStore, type AppStore } from '@/store';
import { fetchCurrentUser, forceUnauthenticated } from '@/store/slices/authSlice';
import { hydrateCart } from '@/store/slices/cartSlice';
import { hydrateWishlist } from '@/store/slices/wishlistSlice';
import { setTheme, showToast, type ThemeMode } from '@/store/slices/uiSlice';
import type { CartItem } from '@/types/flora';

const CART_STORAGE_KEY = 'flora_cart_v1';
const WISHLIST_STORAGE_KEY = 'flora_wishlist_v1';
const THEME_STORAGE_KEY = 'flora_theme_v1';

export default function StoreProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    const store = storeRef.current;
    if (!store) return;

    // 1. Hydrate non-sensitive client preferences (cart, wishlist, theme).
    // Authentication tokens are NEVER stored in localStorage; auth uses HttpOnly cookies exclusively.
    try {
      const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as { items?: CartItem[]; couponCode?: string };
        if (Array.isArray(parsed.items)) {
          store.dispatch(hydrateCart({ items: parsed.items, couponCode: parsed.couponCode }));
        }
      }

      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist) as string[];
        if (Array.isArray(parsed)) {
          store.dispatch(hydrateWishlist(parsed));
        }
      }

      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null;
      if (savedTheme === 'dark' || savedTheme === 'light') {
        store.dispatch(setTheme(savedTheme));
        document.documentElement.classList.toggle('dark', savedTheme === 'dark');
      }
    } catch {
      // Ignore storage access failures in restricted environments
    }

    // 2. Fetch current session from HttpOnly cookie
    void store.dispatch(fetchCurrentUser());

    // 3. Persist cart, wishlist, and theme changes & sync .dark class
    let prevTheme = store.getState().ui.theme;
    const unsubscribe = store.subscribe(() => {
      const state = store.getState();
      if (state.ui.theme !== prevTheme) {
        prevTheme = state.ui.theme;
        document.documentElement.classList.toggle('dark', prevTheme === 'dark');
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, prevTheme);
        } catch {
          // Ignore
        }
      }

      try {
        window.localStorage.setItem(
          CART_STORAGE_KEY,
          JSON.stringify({ items: state.cart.items, couponCode: state.cart.couponCode })
        );
        window.localStorage.setItem(
          WISHLIST_STORAGE_KEY,
          JSON.stringify(state.wishlist.productIds)
        );
      } catch {
        // Ignore
      }
    });

    // 4. Centralized 401/403 handler: clear auth state, notify user, and redirect to login
    const handleUnauthorized = (event: Event) => {
      const customEvent = event as CustomEvent<{
        status?: number;
        message?: string;
        redirectTo?: string;
      }>;
      store.dispatch(forceUnauthenticated());
      store.dispatch(
        showToast({
          message:
            customEvent.detail?.message ||
            'نشست کاربری شما منقضی شده است. لطفاً دوباره وارد شوید.',
          tone: 'error',
        })
      );
      routerRef.current.replace(customEvent.detail?.redirectTo || '/login');
    };

    window.addEventListener('flora:unauthorized', handleUnauthorized);

    return () => {
      unsubscribe();
      window.removeEventListener('flora:unauthorized', handleUnauthorized);
    };
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
