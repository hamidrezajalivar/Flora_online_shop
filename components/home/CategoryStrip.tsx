import Link from 'next/link';
import type { Category } from '@/types/flora';
import SafeImage from '@/components/common/SafeImage';
import { toPersianDigits } from '@/lib/formatters';

interface CategoryStripProps {
  categories: Category[];
}

export default function CategoryStrip({ categories }: CategoryStripProps) {
  return (
    <section
      aria-labelledby="categories-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
    >
      <div className="flex items-end justify-between gap-4 mb-8">
        <div>
          <h2
            id="categories-heading"
            className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]"
          >
            دسته‌بندی‌های برگزیده
          </h2>
          <p className="text-sm text-[#292D29]/70 dark:text-[#B4C2B7] mt-1.5">
            انتخاب بر اساس سبک فضا، میزان نور و نوع گل‌آرایی
          </p>
        </div>

        <Link
          href="/products"
          className="text-sm font-medium text-[#193D32] dark:text-[#BD8D55] hover:underline whitespace-nowrap shrink-0"
        >
          مشاهده همه
        </Link>
      </div>

      <div className="flex items-stretch gap-5 sm:gap-7 overflow-x-auto pb-3 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/categories/${category.slug}`}
            className="group flex flex-col items-center text-center gap-3 min-w-[128px] lg:min-w-0 shrink-0"
          >
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-[#E8E2D7] dark:border-[#243A32] bg-white dark:bg-[#162621] p-1 transition-all duration-200 group-hover:border-[#BD8D55] group-hover:-translate-y-0.5">
              <div className="relative w-full h-full rounded-full overflow-hidden">
                <SafeImage
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="128px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </div>

            <div className="space-y-0.5 max-w-[140px]">
              <h3 className="text-sm font-semibold text-[#292D29] dark:text-[#F3EFE6] group-hover:text-[#193D32] dark:group-hover:text-[#BD8D55] transition-colors">
                {category.name}
              </h3>
              {category.productCount > 0 ? (
                <p className="text-xs text-[#292D29]/55 dark:text-[#B4C2B7] tabular-nums-fa">
                  {toPersianDigits(category.productCount)} اثر منتخب
                </p>
              ) : (
                <p className="text-xs text-[#292D29]/55 dark:text-[#B4C2B7] line-clamp-1">
                  {category.description}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
