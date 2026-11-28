'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Heart, RefreshCw } from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { productService } from '@/services/product.service';
import ProductCard from '@/components/product/ProductCard';
import { toPersianDigits } from '@/lib/formatters';
import type { Product } from '@/types/flora';

export default function WishlistPageClient() {
  const [mounted, setMounted] = useState(false);
  const rawWishlistIds = useAppSelector((state) => state.wishlist.productIds);
  const wishlistIds = mounted ? rawWishlistIds : [];
  const wishlistKey = wishlistIds.join(',');

  const [savedProducts, setSavedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleRetry = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    let active = true;

    if (!wishlistKey) {
      setSavedProducts([]);
      setLoading(false);
      setError(null);
      return;
    }

    const ids = wishlistKey.split(',').filter(Boolean);
    setLoading(true);
    setError(null);

    productService
      .getByIds(ids)
      .then((items) => {
        if (!active) return;
        const orderMap = new Map(ids.map((id, idx) => [id, idx]));
        const ordered = [...items].sort(
          (a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0)
        );
        setSavedProducts(ordered);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'در دریافت محصولات علاقه‌مندی خطایی رخ داد. لطفاً دوباره تلاش کنید.'
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [mounted, wishlistKey, reloadTick]);

  if (wishlistIds.length === 0) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-12 text-center space-y-5 max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#F5F0E6] dark:bg-[#1F352E] text-[#B9755C] flex items-center justify-center mx-auto">
          <Heart className="w-7 h-7" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          لیست علاقه‌مندی‌های شما خالی است
        </h2>
        <p className="text-sm leading-7 text-[#292D29]/75 dark:text-[#B4C2B7]">
          با کلیک روی نماد قلب در کارت هر محصول، گیاهان و دسته‌گل‌های محبوب خود را برای خریدهای بعدی ذخیره کنید.
        </p>
        <Link
          href="/products"
          className="h-11 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center gap-2"
        >
          <span>مرور کلکسیون فلورا</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  if (loading && savedProducts.length === 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlistIds.map((id) => (
          <div
            key={id}
            className="h-96 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-3xl bg-white dark:bg-[#162621] border border-[#B9755C]/40 p-10 text-center space-y-4 max-w-xl mx-auto"
      >
        <p className="text-sm font-medium text-[#B9755C]">{error}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="h-10 px-5 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-xs font-semibold inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>تلاش مجدد</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7] tabular-nums-fa">
        {toPersianDigits(savedProducts.length)} محصول ذخیره‌شده
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {savedProducts.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 2} />
        ))}
      </div>
    </div>
  );
}
