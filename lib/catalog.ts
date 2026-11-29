import type { CartItem, PaginatedResponse, Product, ProductFilterParams } from '@/types/flora';

export const FREE_SHIPPING_THRESHOLD = 3_000_000;
export const STANDARD_SHIPPING_COST = 180_000;

export const VALID_COUPONS: Record<string, { rate: number; label: string }> = {
  FLORA10: { rate: 0.1, label: '۱۰٪ تخفیف خوش‌آمدگویی فلورا' },
  SPRING15: { rate: 0.15, label: '۱۵٪ تخفیف مجموعه بهاری' },
};

export function filterAndSortProducts(
  products: Product[],
  params: ProductFilterParams = {}
): PaginatedResponse<Product> {
  const {
    search = '',
    category = 'all',
    minPrice,
    maxPrice,
    inStockOnly = false,
    sortBy = 'popular',
    page,
    pageNo,
    pageSize = 9,
  } = params;

  const requestedPage =
    typeof pageNo === 'number' && Number.isFinite(pageNo)
      ? Math.max(0, Math.floor(pageNo)) + 1
      : typeof page === 'number' && Number.isFinite(page)
        ? Math.max(1, Math.floor(page))
        : 1;

  const normalizedSearch = search.trim().toLowerCase();

  let filtered = products.filter((product) => {
    if (category && category !== 'all' && product.categorySlug !== category) {
      return false;
    }

    if (inStockOnly && product.stockStatus === 'OUT_OF_STOCK') {
      return false;
    }

    if (typeof minPrice === 'number' && !Number.isNaN(minPrice) && product.price < minPrice) {
      return false;
    }

    if (typeof maxPrice === 'number' && !Number.isNaN(maxPrice) && product.price > maxPrice) {
      return false;
    }

    if (normalizedSearch) {
      const haystack = `${product.name} ${product.botanicalName} ${product.categoryName} ${product.shortDescription}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      case 'newest':
        return Number(b.id.replace(/\D/g, '')) - Number(a.id.replace(/\D/g, ''));
      case 'popular':
      default:
        return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0) || b.reviewCount - a.reviewCount;
    }
  });

  const safePageSize = Math.max(1, Math.floor(pageSize));
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(Math.max(1, requestedPage), totalPages);
  const safePageNo = safePage - 1;
  const startIndex = safePageNo * safePageSize;
  const items = filtered.slice(startIndex, startIndex + safePageSize);

  return {
    items,
    total,
    page: safePage,
    pageNo: safePageNo,
    pageSize: safePageSize,
    totalElements: total,
    totalPages,
    last: safePage >= totalPages || total === 0,
    message: 'OK',
  };
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  productSavings: number;
  couponCode: string | null;
  couponLabel: string | null;
  couponDiscount: number;
  shippingCost: number;
  remainingForFreeShipping: number;
  total: number;
}

export function calculateCartTotals(items: CartItem[], rawCouponCode?: string): CartTotals {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const productSavings = items.reduce((sum, item) => {
    if (item.originalPrice && item.originalPrice > item.price) {
      return sum + (item.originalPrice - item.price) * item.quantity;
    }
    return sum;
  }, 0);

  const normalizedCode = rawCouponCode?.trim().toUpperCase() || '';
  const coupon = normalizedCode ? VALID_COUPONS[normalizedCode] : undefined;
  const couponDiscount = coupon ? Math.round(subtotal * coupon.rate) : 0;

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const shippingCost =
    items.length === 0 || afterCoupon >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - afterCoupon);
  const total = afterCoupon + shippingCost;

  return {
    itemCount,
    subtotal,
    productSavings,
    couponCode: coupon ? normalizedCode : null,
    couponLabel: coupon ? coupon.label : null,
    couponDiscount,
    shippingCost,
    remainingForFreeShipping,
    total,
  };
}
