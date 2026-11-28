'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Leaf,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSearch } from '@/store/slices/filterSlice';
import { setMobileMenuOpen, toggleTheme } from '@/store/slices/uiSlice';
import { toPersianDigits } from '@/lib/formatters';

export default function Header() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const cartItems = useAppSelector((state) => state.cart.items);
  const wishlistIds = useAppSelector((state) => state.wishlist.productIds);
  const user = useAppSelector((state) => state.auth.user);
  const theme = useAppSelector((state) => state.ui.theme);
  const mobileMenuOpen = useAppSelector((state) => state.ui.mobileMenuOpen);
  const globalSearch = useAppSelector((state) => state.filters.search);

  const [query, setQuery] = useState(globalSearch);

  useEffect(() => {
    setQuery(globalSearch);
  }, [globalSearch]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(setSearch(query));
    const trimmed = query.trim();
    router.push(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5F0E6]/95 dark:bg-[#0F1B17]/95 backdrop-blur-md border-b border-[#E8E2D7] dark:border-[#243A32] transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-8">
        {/* Mobile Menu Trigger + Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => dispatch(setMobileMenuOpen(!mobileMenuOpen))}
            aria-label={mobileMenuOpen ? 'بستن منوی ناوبری' : 'باز کردن منوی ناوبری'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-lg text-[#292D29] dark:text-[#F3EFE6] hover:bg-[#E8E2D7]/60 dark:hover:bg-[#1B2E27] transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            href="/"
            aria-label="صفحه اصلی فلورا"
            className="flex items-center gap-2.5 text-[#193D32] dark:text-[#F5F0E6] whitespace-nowrap shrink-0 group"
          >
            <span className="w-9 h-9 rounded-full bg-[#193D32] dark:bg-[#214E40] text-[#F5F0E6] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <Leaf className="w-4 h-4 text-[#BD8D55]" aria-hidden="true" />
            </span>
            <span className="font-flora-brand text-xl sm:text-2xl font-semibold tracking-[0.18em]">
              FLORA
            </span>
          </Link>
        </div>

        {/* Search Bar (Desktop & Tablet) */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="hidden md:flex flex-1 max-w-md relative"
        >
          <label htmlFor="flora-header-search" className="sr-only">
            جستجو در میان گل‌ها و گیاهان
          </label>
          <input
            id="flora-header-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در میان گلها و گیاهان..."
            className="w-full h-11 pr-4 pl-11 rounded-xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-[#292D29] dark:text-[#F3EFE6] placeholder:text-[#292D29]/45 dark:placeholder:text-[#B4C2B7]/55 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#193D32] dark:focus-visible:ring-[#91A995] transition-colors"
          />
          <button
            type="submit"
            aria-label="جستجوی محصول"
            className="absolute left-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#193D32] dark:text-[#91A995] hover:bg-[#F5F0E6] dark:hover:bg-[#243A32] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => dispatch(toggleTheme())}
            aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-[#292D29] dark:text-[#F3EFE6] hover:bg-white dark:hover:bg-[#162621] border border-transparent hover:border-[#E8E2D7] dark:hover:border-[#243A32] transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px] text-[#BD8D55]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          <Link
            href="/wishlist"
            aria-label={`علاقه‌مندی‌ها (${toPersianDigits(wishlistIds.length)} محصول)`}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-[#292D29] dark:text-[#F3EFE6] hover:bg-white dark:hover:bg-[#162621] border border-transparent hover:border-[#E8E2D7] dark:hover:border-[#243A32] transition-colors"
          >
            <Heart className="w-[18px] h-[18px]" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B9755C] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums-fa">
                {toPersianDigits(wishlistIds.length)}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label={`سبد خرید (${toPersianDigits(totalCartCount)} کالا)`}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-[#292D29] dark:text-[#F3EFE6] hover:bg-white dark:hover:bg-[#162621] border border-transparent hover:border-[#E8E2D7] dark:hover:border-[#243A32] transition-colors"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {totalCartCount > 0 && (
              <span
                data-testid="header-cart-count"
                className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-[10px] font-semibold flex items-center justify-center tabular-nums-fa"
              >
                {toPersianDigits(totalCartCount)}
              </span>
            )}
          </Link>

          <Link
            href="/account"
            className="flex items-center gap-2 h-10 px-3 sm:px-4 rounded-xl bg-[#193D32] dark:bg-[#214E40] text-[#F5F0E6] text-xs sm:text-sm font-medium hover:bg-[#122D25] dark:hover:bg-[#285E4D] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline max-w-[110px] truncate">
              {user ? user.fullName : 'حساب کاربری'}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar inside collapse or directly accessible via mobile nav drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E2D7] dark:border-[#243A32] bg-[#F5F0E6] dark:bg-[#0F1B17] px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} role="search" className="relative">
            <label htmlFor="flora-mobile-search" className="sr-only">
              جستجو در میان گل‌ها و گیاهان
            </label>
            <input
              id="flora-mobile-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در میان گلها و گیاهان..."
              className="w-full h-11 pr-4 pl-11 rounded-xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-[#292D29] dark:text-[#F3EFE6]"
            />
            <button
              type="submit"
              aria-label="جستجو"
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 text-[#193D32] dark:text-[#91A995]"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <nav aria-label="منوی موبایل" className="grid grid-cols-2 gap-2">
            {[
              { href: '/', label: 'صفحه اصلی' },
              { href: '/products', label: 'فروشگاه' },
              { href: '/categories/houseplants', label: 'دسته‌بندی‌ها' },
              { href: '/blog', label: 'بلاگ' },
              { href: '/about', label: 'درباره ما' },
              { href: '/contact', label: 'تماس با ما' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => dispatch(setMobileMenuOpen(false))}
                className="px-3 py-2.5 rounded-lg bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm font-medium text-[#292D29] dark:text-[#F3EFE6] hover:border-[#193D32] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
