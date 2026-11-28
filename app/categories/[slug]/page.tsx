import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductCatalogClient from '@/components/product/ProductCatalogClient';
import SafeImage from '@/components/common/SafeImage';
import {
  getCategories,
  getCategoryBySlug,
  getProducts,
} from '@/services/server/catalog.repository';

export const revalidate = 300;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, allCategories, initialData] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getProducts({ category: slug, pageSize: 6 }),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      {/* Category Header Banner */}
      <section className="rounded-3xl overflow-hidden bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32]">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center gap-4">
            <p className="text-xs font-medium text-[#BD8D55]">دسته‌بندی تخصصی فلورا</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
              {category.name}
            </h1>
            <p className="text-sm sm:text-base leading-7 text-[#292D29]/80 dark:text-[#D9E2DA]">
              {category.description}
            </p>
          </div>
          <div className="md:col-span-5 relative min-h-[220px]">
            <SafeImage
              src={category.image}
              alt={category.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Sibling Categories Quick Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {allCategories.map((item) => {
          const active = item.slug === category.slug;
          return (
            <Link
              key={item.id}
              href={`/categories/${item.slug}`}
              className={`h-10 px-4 rounded-xl text-sm font-medium inline-flex items-center whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17]'
                  : 'bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] hover:border-[#193D32]'
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>

      <ProductCatalogClient
        categories={allCategories}
        initialCategory={category.slug}
        initialData={initialData}
        hideCategoryFilter
      />
    </div>
  );
}
