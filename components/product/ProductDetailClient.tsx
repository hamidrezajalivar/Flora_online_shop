'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Droplets,
  Heart,
  Minus,
  PawPrint,
  Plus,
  Ruler,
  ShoppingBag,
  Sparkles,
  Star,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { Product, ProductReview } from '@/types/flora';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart } from '@/store/slices/cartSlice';
import { toggleWishlist } from '@/store/slices/wishlistSlice';
import { showToast } from '@/store/slices/uiSlice';
import {
  calculateDiscountPercent,
  formatPersianDate,
  getStockLabel,
  toPersianDigits,
} from '@/lib/formatters';
import SafeImage from '@/components/common/SafeImage';
import PriceDisplay from '@/components/common/PriceDisplay';
import ProductCard from '@/components/product/ProductCard';
import { productService } from '@/services/product.service';

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailClient({
  product: initialProduct,
  relatedProducts,
}: ProductDetailClientProps) {
  const dispatch = useAppDispatch();
  const [mounted, setMounted] = useState(false);
  const [product, setProduct] = useState<Product>(initialProduct);
  const wishlistIds = useAppSelector((state) => state.wishlist.productIds);
  const isWishlisted = mounted && wishlistIds.includes(product.id);
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK' || product.stock <= 0;
  const discountPercent = calculateDiscountPercent(product.price, product.originalPrice);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<ProductReview[]>(initialProduct.reviews);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lazily fetch fresh product details via Swagger POST /products endpoint
  useEffect(() => {
    const controller = new AbortController();

    const hydrateDetails = async () => {
      try {
        const detail = await productService.fetchProductDetails(
          {
            productName: initialProduct.name,
            productPrice: initialProduct.price,
            productCount: initialProduct.stock,
            productDescription: initialProduct.description,
            categoryId: initialProduct.categoryId ?? 0,
          },
          controller.signal
        );

        if (controller.signal.aborted || !detail?.product) return;

        setProduct((prev) => ({
          ...prev,
          productId: detail.productId ?? prev.productId,
          name: detail.product.name || prev.name,
          price: detail.product.price,
          stock: detail.product.stock,
          stockStatus: detail.product.stockStatus,
          description: detail.product.description || prev.description,
          categoryId: detail.categoryId ?? prev.categoryId,
          categoryName: detail.product.categoryName || prev.categoryName,
          images:
            detail.product.images.length > 0 && detail.imageUrl
              ? detail.product.images
              : prev.images,
        }));
      } catch {
        // Keep SSR-provided product details if request is aborted or backend is unreachable
      }
    };

    void hydrateDetails();
    return () => {
      controller.abort();
    };
  }, [
    initialProduct.id,
    initialProduct.name,
    initialProduct.price,
    initialProduct.stock,
    initialProduct.description,
    initialProduct.categoryId,
  ]);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    dispatch(addToCart({ product, quantity }));
    dispatch(
      showToast({
        message: `${toPersianDigits(quantity)} عدد «${product.name}» به سبد خرید اضافه شد.`,
        tone: 'success',
      })
    );
  };

  const handleToggleWishlist = () => {
    dispatch(toggleWishlist(product.id));
    dispatch(
      showToast({
        message: isWishlisted ? 'از علاقه‌مندی‌ها حذف شد.' : 'به لیست علاقه‌مندی‌ها اضافه شد.',
        tone: 'info',
      })
    );
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (reviewerName.trim().length < 2 || reviewComment.trim().length < 5) {
      dispatch(
        showToast({
          message: 'لطفاً نام و متن دیدگاه خود را به‌صورت کامل وارد کنید.',
          tone: 'error',
        })
      );
      return;
    }

    setIsSubmittingReview(true);
    try {
      const savedReview = await productService.addReview(product.slug, {
        authorName: reviewerName.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviews((prev) => [savedReview, ...prev]);
      setReviewerName('');
      setReviewComment('');
      setReviewRating(5);
      dispatch(showToast({ message: 'دیدگاه ارزشمند شما با موفقیت ثبت شد.', tone: 'success' }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'ثبت دیدگاه با خطا مواجه شد. لطفاً دوباره تلاش کنید.';
      dispatch(showToast({ message, tone: 'error' }));
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const careItems = product.careSpecs
    ? [
        { icon: Sun, label: 'نور مورد نیاز', value: product.careSpecs.light },
        { icon: Droplets, label: 'برنامه آبیاری', value: product.careSpecs.watering },
        { icon: Thermometer, label: 'دمای ایده‌آل', value: product.careSpecs.temperature },
        { icon: Wind, label: 'رطوبت محیط', value: product.careSpecs.humidity },
        { icon: Sparkles, label: 'بستر و خاک', value: product.careSpecs.soil },
        { icon: Ruler, label: 'ارتفاع تقریبی', value: product.careSpecs.heightCm },
        {
          icon: PawPrint,
          label: 'ایمنی حیوانات خانگی',
          value: product.careSpecs.petFriendly ? 'سازگار و بی‌خطر' : 'دور از دسترس حیوانات خانگی',
        },
      ]
    : [];

  return (
    <div className="space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="مسیر صفحه" className="flex items-center gap-2 text-xs text-[#292D29]/65 dark:text-[#B4C2B7]">
        <Link href="/" className="hover:text-[#193D32] dark:hover:text-[#BD8D55]">
          صفحه اصلی
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href={`/categories/${product.categorySlug}`}
          className="hover:text-[#193D32] dark:hover:text-[#BD8D55]"
        >
          {product.categoryName}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#193D32] dark:text-[#F5F0E6] font-medium truncate">
          {product.name}
        </span>
      </nav>

      {/* Main Split: Gallery + Contiguous Purchase Module */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32]">
            <SafeImage
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
            {discountPercent > 0 && !isOutOfStock && (
              <span className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-[#B9755C] text-white text-xs font-semibold tabular-nums-fa">
                {toPersianDigits(discountPercent)}٪ تخفیف
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  aria-label={`نمایش تصویر ${toPersianDigits(idx + 1)}`}
                  className={`relative w-24 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-colors ${
                    selectedImage === idx
                      ? 'border-[#193D32] dark:border-[#BD8D55]'
                      : 'border-[#E8E2D7] dark:border-[#243A32] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img}
                    alt={`${product.name} نمای ${idx + 1}`}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-xs text-[#292D29]/65 dark:text-[#B4C2B7]">
              <span>
                {product.categoryName} · <span dir="ltr">{product.botanicalName}</span>
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums-fa">
                <Star className="w-4 h-4 text-[#BD8D55] fill-[#BD8D55]" aria-hidden="true" />
                <span>{toPersianDigits(product.rating.toFixed(1))}</span>
                <span>({toPersianDigits(reviews.length)} دیدگاه)</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6] leading-snug">
              {product.name}
            </h1>
          </div>

          <p className="text-sm sm:text-base leading-7 text-[#292D29]/80 dark:text-[#D9E2DA]">
            {product.description}
          </p>

          <div className="py-4 border-y border-[#E8E2D7] dark:border-[#243A32] space-y-3">
            <PriceDisplay
              price={product.price}
              originalPrice={product.originalPrice}
              size="lg"
            />

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  isOutOfStock
                    ? 'text-[#B9755C]'
                    : 'text-[#193D32] dark:text-[#91A995]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{getStockLabel(product.stockStatus)}</span>
                {!isOutOfStock && (
                  <span className="tabular-nums-fa">
                    ({toPersianDigits(product.stock)} عدد باقی‌مانده)
                  </span>
                )}
              </span>

              {product.potMaterial && (
                <span className="text-[#292D29]/65 dark:text-[#B4C2B7]">
                  جنس گلدان: {product.potMaterial}
                </span>
              )}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">تعداد:</span>
              <div className="inline-flex items-center rounded-xl border border-[#E8E2D7] dark:border-[#243A32] bg-[#F5F0E6]/60 dark:bg-[#0F1B17]">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="کاهش تعداد"
                  className="w-10 h-10 flex items-center justify-center disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums-fa">
                  {toPersianDigits(quantity)}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="افزایش تعداد"
                  className="w-10 h-10 flex items-center justify-center disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1 h-12 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#122D25] dark:hover:bg-[#CDA06A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>{isOutOfStock ? 'فعلاً ناموجود است' : 'افزودن به سبد خرید'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                aria-pressed={isWishlisted}
                className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${
                  isWishlisted
                    ? 'bg-[#B9755C] border-[#B9755C] text-white'
                    : 'border-[#E8E2D7] dark:border-[#243A32] hover:border-[#193D32]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Botanical Care Specifications */}
      {careItems.length > 0 && (
        <section aria-labelledby="care-specs-heading" className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2
                id="care-specs-heading"
                className="text-xl sm:text-2xl font-bold text-[#193D32] dark:text-[#F5F0E6]"
              >
                شناسنامه و شرایط نگهداری گیاه
              </h2>
              <p className="text-sm text-[#292D29]/70 dark:text-[#B4C2B7] mt-1">
                سطح نگهداری: {product.careSpecs?.difficulty}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {careItems.map((spec) => {
              const Icon = spec.icon;
              return (
                <div
                  key={spec.label}
                  className="p-5 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-2"
                >
                  <div className="flex items-center gap-2 text-[#193D32] dark:text-[#BD8D55]">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h3 className="text-xs font-semibold">{spec.label}</h3>
                  </div>
                  <p className="text-sm leading-6 text-[#292D29]/85 dark:text-[#D9E2DA]">
                    {spec.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Customer Reviews + Review Form */}
      <section aria-labelledby="reviews-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <h2
            id="reviews-heading"
            className="text-xl sm:text-2xl font-bold text-[#193D32] dark:text-[#F5F0E6]"
          >
            دیدگاه خریداران ({toPersianDigits(reviews.length)})
          </h2>

          {reviews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-[#292D29]/70 dark:text-[#B4C2B7]">
              هنوز دیدگاهی برای این محصول ثبت نشده است. اولین نفری باشید که تجربه نگهداری خود را به اشتراک می‌گذارد.
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <span>{rev.authorName}</span>
                      {rev.verifiedPurchase && (
                        <span className="text-xs font-normal text-[#193D32] dark:text-[#91A995]">
                          · خریدار تاییدشده
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-[#292D29]/60 dark:text-[#B4C2B7]">
                      {formatPersianDate(rev.createdAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1" aria-label={`امتیاز ${toPersianDigits(rev.rating)} از ۵`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= rev.rating
                            ? 'text-[#BD8D55] fill-[#BD8D55]'
                            : 'text-[#E8E2D7] dark:text-[#243A32]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-7 text-[#292D29]/85 dark:text-[#D9E2DA]">
                    {rev.comment}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Review Submission Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="p-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-4"
          >
            <h3 className="text-lg font-semibold text-[#193D32] dark:text-[#F5F0E6]">
              ثبت دیدگاه جدید
            </h3>

            <div className="space-y-1.5">
              <label htmlFor="review-author" className="block text-xs font-medium">
                نام شما
              </label>
              <input
                id="review-author"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="مثلاً مهرداد رضایی"
                className="w-full h-10 px-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="review-rating" className="block text-xs font-medium">
                امتیاز شما
              </label>
              <select
                id="review-rating"
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              >
                <option value={5}>۵ ستاره — عالی</option>
                <option value={4}>۴ ستاره — بسیار خوب</option>
                <option value={3}>۳ ستاره — متوسط</option>
                <option value={2}>۲ ستاره — ضعیف</option>
                <option value={1}>۱ ستاره — نیاز به بهبود</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="review-comment" className="block text-xs font-medium">
                متن دیدگاه
              </label>
              <textarea
                id="review-comment"
                rows={4}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="تجربه خود از کیفیت گیاه، بسته‌بندی و ارسال را بنویسید..."
                className="w-full p-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingReview}
              className="w-full h-11 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold hover:bg-[#122D25] dark:hover:bg-[#CDA06A] transition-colors disabled:opacity-50"
            >
              {isSubmittingReview ? 'در حال ثبت دیدگاه...' : 'ارسال دیدگاه'}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-6">
          <h2
            id="related-heading"
            className="text-xl sm:text-2xl font-bold text-[#193D32] dark:text-[#F5F0E6]"
          >
            گیاهان و چیدمان‌های مشابه
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
