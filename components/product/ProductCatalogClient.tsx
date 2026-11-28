'use client';

import { useEffect, useState } from 'react';
import { SlidersHorizontal, Search, RotateCcw, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import type { Category, PaginatedResponse, Product, SortOption } from '@/types/flora';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  resetFilters,
  setCategory,
  setInStockOnly,
  setPage,
  setPriceRange,
  setSearch,
  setSortBy,
} from '@/store/slices/filterSlice';
import { productService } from '@/services/product.service';
import ProductCard from '@/components/product/ProductCard';
import { toPersianDigits } from '@/lib/formatters';

interface ProductCatalogClientProps {
  categories: Category[];
  initialCategory?: string;
  initialSearch?: string;
  initialSortBy?: SortOption;
  initialData: PaginatedResponse<Product>;
  hideCategoryFilter?: boolean;
}

const PRICE_PRESETS = [
  { label: 'همه قیمت‌ها', min: null, max: null },
  { label: 'تا ۲,۰۰۰,۰۰۰ تومان', min: null, max: 2_000_000 },
  { label: '۲ تا ۴ میلیون تومان', min: 2_000_000, max: 4_000_000 },
  { label: 'بالای ۴,۰۰۰,۰۰۰ تومان', min: 4_000_000, max: null },
];

export default function ProductCatalogClient({
  categories,
  initialCategory = 'all',
  initialSearch = '',
  initialSortBy = 'popular',
  initialData,
  hideCategoryFilter = false,
}: ProductCatalogClientProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.filters);

  const [initialized, setInitialized] = useState(false);
  const [data, setData] = useState<PaginatedResponse<Product>>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync route-provided initial props into Redux filterSlice on mount
  useEffect(() => {
    dispatch(setCategory(initialCategory));
    dispatch(setSearch(initialSearch));
    dispatch(setSortBy(initialSortBy));
    setInitialized(true);
  }, [dispatch, initialCategory, initialSearch, initialSortBy]);

  // Fetch filtered/paginated results via modular productService whenever filters change
  useEffect(() => {
    if (!initialized) return;

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await productService.list({
          search: filters.search || undefined,
          category: filters.category,
          minPrice: filters.minPrice ?? undefined,
          maxPrice: filters.maxPrice ?? undefined,
          inStockOnly: filters.inStockOnly,
          sortBy: filters.sortBy,
          page: filters.page,
          pageSize: 6,
        });
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'خطا در دریافت محصولات.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [
    initialized,
    filters.search,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.inStockOnly,
    filters.sortBy,
    filters.page,
  ]);

  const handleReset = () => {
    dispatch(resetFilters());
    if (hideCategoryFilter) {
      dispatch(setCategory(initialCategory));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
          className="h-11 px-4 rounded-xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm font-medium inline-flex items-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span>{mobileFiltersOpen ? 'بستن فیلترها' : 'فیلتر محصولات'}</span>
        </button>

        <span className="text-xs text-[#292D29]/70 dark:text-[#B4C2B7] tabular-nums-fa">
          {toPersianDigits(data.total)} محصول
        </span>
      </div>

      {/* Filters Sidebar */}
      <aside
        aria-label="فیلترهای فروشگاه"
        className={`lg:col-span-3 space-y-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-5 ${
          mobileFiltersOpen ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#E8E2D7] dark:border-[#243A32] pb-3.5">
          <h2 className="text-base font-semibold text-[#193D32] dark:text-[#F5F0E6]">
            فیلترها
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-[#B9755C] hover:underline inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>پاک کردن</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="space-y-2">
          <label
            htmlFor="catalog-search-input"
            className="block text-xs font-semibold text-[#292D29]/80 dark:text-[#D9E2DA]"
          >
            جستجو در نام گیاه
          </label>
          <div className="relative">
            <input
              id="catalog-search-input"
              type="search"
              value={filters.search}
              onChange={(e) => dispatch(setSearch(e.target.value))}
              placeholder="مثلاً فیکوس، ارکیده..."
              className="w-full h-10 pr-3 pl-9 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#193D32]"
            />
            <Search
              className="w-4 h-4 text-[#292D29]/45 dark:text-[#B4C2B7]/60 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Category Filter */}
        {!hideCategoryFilter && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#292D29]/80 dark:text-[#D9E2DA]">
              دسته‌بندی
            </h3>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => dispatch(setCategory('all'))}
                className={`w-full text-right px-3 py-2 rounded-xl text-sm transition-colors ${
                  filters.category === 'all'
                    ? 'bg-[#193D32] text-[#F5F0E6] font-medium'
                    : 'hover:bg-[#F5F0E6] dark:hover:bg-[#1F352E] text-[#292D29]/80 dark:text-[#D9E2DA]'
                }`}
              >
                همه محصولات
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => dispatch(setCategory(cat.slug))}
                  className={`w-full text-right px-3 py-2 rounded-xl text-sm transition-colors flex items-center justify-between ${
                    filters.category === cat.slug
                      ? 'bg-[#193D32] text-[#F5F0E6] font-medium'
                      : 'hover:bg-[#F5F0E6] dark:hover:bg-[#1F352E] text-[#292D29]/80 dark:text-[#D9E2DA]'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-xs opacity-70 tabular-nums-fa">
                    {toPersianDigits(cat.productCount)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Price Filter */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[#292D29]/80 dark:text-[#D9E2DA]">
            محدوده قیمت
          </h3>
          <div className="space-y-1.5">
            {PRICE_PRESETS.map((preset) => {
              const active =
                filters.minPrice === preset.min && filters.maxPrice === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    dispatch(setPriceRange({ minPrice: preset.min, maxPrice: preset.max }))
                  }
                  className={`w-full text-right px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors tabular-nums-fa ${
                    active
                      ? 'bg-[#193D32] text-[#F5F0E6] font-medium'
                      : 'hover:bg-[#F5F0E6] dark:hover:bg-[#1F352E] text-[#292D29]/80 dark:text-[#D9E2DA]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Availability Toggle */}
        <div className="pt-2 border-t border-[#E8E2D7] dark:border-[#243A32]">
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-sm font-medium text-[#292D29] dark:text-[#F3EFE6]">
              فقط کالاهای موجود
            </span>
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => dispatch(setInStockOnly(e.target.checked))}
              className="w-4 h-4 accent-[#193D32] rounded"
            />
          </label>
        </div>
      </aside>

      {/* Main Catalog Area */}
      <div className="lg:col-span-9 space-y-6">
        {/* Top Sort & Result Summary Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32]">
          <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7] tabular-nums-fa">
            نمایش {toPersianDigits(data.items.length)} از {toPersianDigits(data.total)} اثر گیاهی
          </p>

          <div className="flex items-center gap-3">
            <label
              htmlFor="catalog-sort-select"
              className="text-xs font-medium text-[#292D29]/70 dark:text-[#B4C2B7] whitespace-nowrap"
            >
              مرتب‌سازی:
            </label>
            <select
              id="catalog-sort-select"
              value={filters.sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value as SortOption))}
              className="h-10 px-3 rounded-xl bg-[#F5F0E6]/70 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-[#292D29] dark:text-[#F3EFE6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#193D32]"
            >
              <option value="popular">پرفروش‌ترین</option>
              <option value="newest">جدیدترین</option>
              <option value="price-asc">ارزان‌ترین</option>
              <option value="price-desc">گران‌ترین</option>
              <option value="rating">بالاترین امتیاز</option>
            </select>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div
            role="alert"
            className="p-6 rounded-2xl bg-[#B9755C]/10 border border-[#B9755C]/30 text-[#B9755C] flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="h-9 px-4 rounded-xl bg-[#B9755C] text-white text-xs font-semibold"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#E8E2D7] dark:bg-[#243A32]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-[#E8E2D7] dark:bg-[#243A32] rounded" />
                  <div className="h-5 w-4/5 bg-[#E8E2D7] dark:bg-[#243A32] rounded" />
                  <div className="h-8 w-full bg-[#E8E2D7] dark:bg-[#243A32] rounded mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : data.items.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-12 text-center space-y-4">
            <h3 className="text-lg font-semibold text-[#193D32] dark:text-[#F5F0E6]">
              محصولی با این مشخصات یافت نشد
            </h3>
            <p className="text-sm text-[#292D29]/70 dark:text-[#B4C2B7] max-w-md mx-auto">
              لطفاً عبارت جستجو یا فیلترهای قیمت و دسته‌بندی را تغییر دهید تا گزینه‌های بیشتری نمایش داده شوند.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="h-10 px-5 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-medium"
            >
              نمایش همه محصولات
            </button>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {data.items.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index === 0} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data.totalPages > 1 && (
          <nav
            aria-label="صفحه‌بندی محصولات"
            className="flex items-center justify-center gap-2 pt-4"
          >
            <button
              type="button"
              disabled={data.page <= 1}
              onClick={() => dispatch(setPage(data.page - 1))}
              aria-label="صفحه قبل"
              className="h-10 px-3 rounded-xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm flex items-center gap-1 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
              <span>قبلی</span>
            </button>

            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                onClick={() => dispatch(setPage(pageNum))}
                aria-current={data.page === pageNum ? 'page' : undefined}
                className={`w-10 h-10 rounded-xl text-sm font-medium tabular-nums-fa transition-colors ${
                  data.page === pageNum
                    ? 'bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17]'
                    : 'bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] hover:border-[#193D32]'
                }`}
              >
                {toPersianDigits(pageNum)}
              </button>
            ))}

            <button
              type="button"
              disabled={data.page >= data.totalPages}
              onClick={() => dispatch(setPage(data.page + 1))}
              aria-label="صفحه بعد"
              className="h-10 px-3 rounded-xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm flex items-center gap-1 disabled:opacity-40"
            >
              <span>بعدی</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
