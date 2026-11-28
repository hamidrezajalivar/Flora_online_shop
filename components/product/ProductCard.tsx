'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import type { Product } from '@/types/flora';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/store/slices/cartSlice';
import { toggleWishlist } from '@/store/slices/wishlistSlice';
import { showToast } from '@/store/slices/uiSlice';
import { calculateDiscountPercent, toPersianDigits } from '@/lib/formatters';
import SafeImage from '@/components/common/SafeImage';
import PriceDisplay from '@/components/common/PriceDisplay';

interface ProductCardProps {
  product: Product;
  surface?: 'default' | 'forest';
  priority?: boolean;
}

export default function ProductCard({
  product,
  surface = 'default',
  priority = false,
}: ProductCardProps) {
  const dispatch = useAppDispatch();
  const [mounted, setMounted] = useState(false);
  const wishlistIds = useAppSelector((state) => state.wishlist.productIds);
  const isWishlisted = mounted && wishlistIds.includes(product.id);
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK' || product.stock <= 0;
  const discountPercent = calculateDiscountPercent(product.price, product.originalPrice);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    dispatch(addToCart({ product, quantity: 1 }));
    dispatch(
      showToast({
        message: `«${product.name}» به سبد خرید اضافه شد.`,
        tone: 'success',
      })
    );
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product.id));
    dispatch(
      showToast({
        message: isWishlisted
          ? `«${product.name}» از علاقه‌مندی‌ها حذف شد.`
          : `«${product.name}» به علاقه‌مندی‌ها اضافه شد.`,
        tone: 'info',
      })
    );
  };

  const cardSurfaceClasses =
    surface === 'forest'
      ? 'bg-[#132E25] border-[#285A4B] text-[#F5F0E6]'
      : 'bg-white dark:bg-[#162621] border-[#E8E2D7] dark:border-[#243A32] text-[#292D29] dark:text-[#F3EFE6]';

  return (
    <article
      className={`group flex flex-col rounded-2xl border overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${cardSurfaceClasses}`}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE9DC] dark:bg-[#1B2E27]">
        <Link href={`/products/${product.slug}`} className="relative block w-full h-full">
          <SafeImage
            src={product.images[0] || '/images/monstera.jpg'}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
              isOutOfStock ? 'opacity-60 grayscale-[35%]' : ''
            }`}
          />
        </Link>

        {/* Discount or Out-of-Stock Corner Marker */}
        {discountPercent > 0 && !isOutOfStock && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#B9755C] text-white text-xs font-semibold tabular-nums-fa">
            {toPersianDigits(discountPercent)}٪ تخفیف
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#292D29]/85 text-[#F5F0E6] text-xs font-medium">
            ناموجود
          </span>
        )}

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            isWishlisted
              ? `حذف ${product.name} از علاقه‌مندی‌ها`
              : `افزودن ${product.name} به علاقه‌مندی‌ها`
          }
          aria-pressed={isWishlisted}
          className={`absolute top-3 left-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors ${
            isWishlisted
              ? 'bg-[#B9755C] text-white'
              : 'bg-white/90 dark:bg-[#0F1B17]/85 text-[#292D29] dark:text-[#F3EFE6] hover:bg-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Product Details */}
      <div className="flex flex-col flex-1 p-4 sm:p-5 gap-3">
        <div
          className={`flex items-center justify-between gap-2 text-xs ${
            surface === 'forest'
              ? 'text-[#91A995]'
              : 'text-[#292D29]/60 dark:text-[#B4C2B7]'
          }`}
        >
          <span className="truncate">{product.categoryName}</span>
          <span className="flex items-center gap-1 shrink-0 tabular-nums-fa">
            <Star className="w-3.5 h-3.5 text-[#BD8D55] fill-[#BD8D55]" aria-hidden="true" />
            <span>{toPersianDigits(product.rating.toFixed(1))}</span>
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="text-base font-semibold leading-6 line-clamp-2 hover:text-[#BD8D55] transition-colors min-h-[3rem]"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3 border-t border-[#E8E2D7]/70 dark:border-[#243A32] flex items-center justify-between gap-3">
          <PriceDisplay
            price={product.price}
            originalPrice={product.originalPrice}
            size="sm"
            inverted={surface === 'forest'}
          />

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            aria-label={`افزودن ${product.name} به سبد خرید`}
            className={`h-9 px-3.5 rounded-xl text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              isOutOfStock
                ? 'bg-[#E8E2D7] dark:bg-[#1E332C] text-[#292D29]/45 dark:text-[#B4C2B7]/45 cursor-not-allowed'
                : surface === 'forest'
                  ? 'bg-[#BD8D55] text-[#193D32] hover:bg-[#CDA06A]'
                  : 'bg-[#193D32] dark:bg-[#214E40] text-[#F5F0E6] hover:bg-[#122D25] dark:hover:bg-[#2B6452]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isOutOfStock ? 'ناموجود' : 'افزودن'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
