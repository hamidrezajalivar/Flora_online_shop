'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, Minus, Plus, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  applyCoupon,
  clearCoupon,
  removeFromCart,
  updateQuantity,
} from '@/store/slices/cartSlice';
import { showToast } from '@/store/slices/uiSlice';
import {
  calculateCartTotals,
  FREE_SHIPPING_THRESHOLD,
  VALID_COUPONS,
} from '@/lib/catalog';
import { formatToman, toPersianDigits } from '@/lib/formatters';
import SafeImage from '@/components/common/SafeImage';

export default function CartPageClient() {
  const dispatch = useAppDispatch();
  const [mounted, setMounted] = useState(false);
  const { items: rawItems, couponCode } = useAppSelector((state) => state.cart);
  const items = mounted ? rawItems : [];
  const [couponInput, setCouponInput] = useState(couponCode);

  useEffect(() => {
    setMounted(true);
  }, []);

  const totals = calculateCartTotals(items, couponCode);
  const freeShippingProgress = Math.min(
    100,
    Math.round((totals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleApplyCoupon = (e: FormEvent) => {
    e.preventDefault();
    const normalized = couponInput.trim().toUpperCase();
    if (!normalized) {
      dispatch(clearCoupon());
      return;
    }
    if (!VALID_COUPONS[normalized]) {
      dispatch(
        showToast({
          message: 'کد تخفیف واردشده معتبر نیست. (کد نمونه: FLORA10)',
          tone: 'error',
        })
      );
      return;
    }
    dispatch(applyCoupon(normalized));
    dispatch(
      showToast({
        message: `کد تخفیف ${normalized} با موفقیت اعمال شد.`,
        tone: 'success',
      })
    );
  };

  if (items.length === 0) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-12 text-center space-y-5 max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-[#F5F0E6] dark:bg-[#1F352E] text-[#193D32] dark:text-[#BD8D55] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-7 h-7" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          سبد خرید شما در حال حاضر خالی است
        </h2>
        <p className="text-sm leading-7 text-[#292D29]/75 dark:text-[#B4C2B7]">
          از میان گیاهان آپارتمانی کلکسیونی و دسته‌گل‌های تازه فلورا، زیبایی طبیعی خانه خود را انتخاب کنید.
        </p>
        <Link
          href="/products"
          className="h-11 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#122D25] transition-colors"
        >
          <span>مشاهده فروشگاه</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Cart Items Column */}
      <div className="lg:col-span-8 space-y-4">
        {/* Free Shipping Progress */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-3">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#193D32] dark:text-[#F5F0E6]">
            <Truck className="w-4 h-4 text-[#BD8D55] shrink-0" aria-hidden="true" />
            {totals.remainingForFreeShipping === 0 ? (
              <span>تبریک! سفارش شما شامل ارسال رایگان ویژه فلورا شد.</span>
            ) : (
              <span className="tabular-nums-fa">
                تنها {formatToman(totals.remainingForFreeShipping)} دیگر تا ارسال رایگان به سراسر ایران
              </span>
            )}
          </div>
          <div className="h-2 rounded-full bg-[#F5F0E6] dark:bg-[#0F1B17] overflow-hidden">
            <div
              className="h-full bg-[#193D32] dark:bg-[#BD8D55] transition-all duration-300"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Item Cards */}
        {items.map((item, index) => (
          <article
            key={item.productId}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32]"
          >
            <Link
              href={`/products/${item.slug}`}
              className="relative w-full sm:w-28 aspect-[4/3] sm:aspect-square rounded-xl overflow-hidden bg-[#F5F0E6] dark:bg-[#1B2E27] shrink-0"
            >
              <SafeImage
                src={item.image}
                alt={item.name}
                fill
                priority={index === 0}
                sizes="112px"
                className="object-cover"
              />
            </Link>

            <div className="flex-1 space-y-1.5 min-w-0">
              <Link
                href={`/products/${item.slug}`}
                className="text-base font-semibold text-[#193D32] dark:text-[#F5F0E6] hover:text-[#BD8D55] transition-colors block"
              >
                {item.name}
              </Link>
              {item.potMaterial && (
                <p className="text-xs text-[#292D29]/65 dark:text-[#B4C2B7]">
                  {item.potMaterial}
                </p>
              )}
              <p className="text-sm font-medium text-[#193D32] dark:text-[#91A995] tabular-nums-fa pt-1">
                {formatToman(item.price)}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E8E2D7] dark:border-[#243A32]">
              <div className="inline-flex items-center rounded-xl border border-[#E8E2D7] dark:border-[#243A32] bg-[#F5F0E6]/60 dark:bg-[#0F1B17]">
                <button
                  type="button"
                  onClick={() =>
                    dispatch(
                      updateQuantity({ productId: item.productId, quantity: item.quantity - 1 })
                    )
                  }
                  aria-label={`کاهش تعداد ${item.name}`}
                  className="w-9 h-9 flex items-center justify-center"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums-fa">
                  {toPersianDigits(item.quantity)}
                </span>
                <button
                  type="button"
                  disabled={item.quantity >= item.maxStock}
                  onClick={() =>
                    dispatch(
                      updateQuantity({ productId: item.productId, quantity: item.quantity + 1 })
                    )
                  }
                  aria-label={`افزایش تعداد ${item.name}`}
                  className="w-9 h-9 flex items-center justify-center disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="text-left min-w-[110px] tabular-nums-fa">
                <p className="text-sm font-bold text-[#193D32] dark:text-[#F5F0E6]">
                  {formatToman(item.price * item.quantity)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => dispatch(removeFromCart(item.productId))}
                aria-label={`حذف ${item.name} از سبد خرید`}
                className="p-2 rounded-lg text-[#B9755C] hover:bg-[#B9755C]/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Order Summary Column */}
      <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-6 space-y-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold text-[#193D32] dark:text-[#F5F0E6] border-b border-[#E8E2D7] dark:border-[#243A32] pb-3.5">
          خلاصه سفارش
        </h2>

        {/* Coupon Form */}
        <form onSubmit={handleApplyCoupon} className="space-y-2">
          <label htmlFor="cart-coupon-input" className="block text-xs font-medium">
            کد تخفیف (کد نمونه: FLORA10)
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                id="cart-coupon-input"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="FLORA10"
                dir="ltr"
                className="w-full h-10 pr-9 pl-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm uppercase"
              />
              <Tag
                className="w-4 h-4 text-[#BD8D55] absolute right-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl border border-[#193D32] dark:border-[#BD8D55] text-xs font-semibold text-[#193D32] dark:text-[#BD8D55] hover:bg-[#193D32] hover:text-[#F5F0E6] transition-colors whitespace-nowrap"
            >
              اعمال
            </button>
          </div>
          {totals.couponLabel && (
            <p className="text-xs text-[#193D32] dark:text-[#91A995]">{totals.couponLabel}</p>
          )}
        </form>

        {/* Totals Breakdown */}
        <div className="space-y-3 text-sm tabular-nums-fa border-t border-[#E8E2D7] dark:border-[#243A32] pt-4">
          <div className="flex items-center justify-between">
            <span className="text-[#292D29]/75 dark:text-[#B4C2B7]">
              جمع کالاها ({toPersianDigits(totals.itemCount)} عدد)
            </span>
            <span>{formatToman(totals.subtotal)}</span>
          </div>

          {totals.productSavings > 0 && (
            <div className="flex items-center justify-between text-[#B9755C]">
              <span>تخفیف ویژه محصولات</span>
              <span>{formatToman(totals.productSavings)} −</span>
            </div>
          )}

          {totals.couponDiscount > 0 && (
            <div className="flex items-center justify-between text-[#B9755C]">
              <span>تخفیف کد ({totals.couponCode})</span>
              <span>{formatToman(totals.couponDiscount)} −</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[#292D29]/75 dark:text-[#B4C2B7]">هزینه ارسال تخصصی</span>
            <span>{totals.shippingCost === 0 ? 'رایگان' : formatToman(totals.shippingCost)}</span>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E8E2D7] dark:border-[#243A32] text-base font-bold text-[#193D32] dark:text-[#F5F0E6]">
            <span>مبلغ قابل پرداخت</span>
            <span>{formatToman(totals.total)}</span>
          </div>
        </div>

        <Link
          href="/checkout"
          className="w-full h-12 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#122D25] dark:hover:bg-[#CDA06A] transition-colors"
        >
          <span>ادامه و تسویه حساب</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </Link>
      </aside>
    </div>
  );
}
