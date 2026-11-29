import ProductCatalogClient from '@/components/product/ProductCatalogClient';
import { getCategoriesPage, getProducts } from '@/services/server/catalog.repository';
import type { SortOption } from '@/types/flora';

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sortBy?: SortOption;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const search = params.search || '';
  const category = params.category || 'all';
  const sortBy = params.sortBy || 'popular';
  const page = Number(params.page || '1') || 1;

  const [categoriesPage, initialData] = await Promise.all([
    getCategoriesPage({ pageNo: 0, pageSize: 20 }),
    getProducts({
      search,
      category,
      sortBy,
      page,
      pageSize: 6,
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="space-y-2 border-b border-[#E8E2D7] dark:border-[#243A32] pb-6">
        <p className="text-xs font-medium text-[#BD8D55]">گالری کامل محصولات فلورا</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          فروشگاه گل و گیاهان آپارتمانی
        </h1>
        <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7] max-w-2xl">
          تمامی گیاهان با خاک تخصصی، گلدان استاندارد و ضمانت سلامت تحویل داده میشوند.
        </p>
      </div>

      <ProductCatalogClient
        categories={categoriesPage.items}
        initialCategoriesPage={categoriesPage}
        initialCategory={category}
        initialSearch={search}
        initialSortBy={sortBy}
        initialData={initialData}
      />
    </div>
  );
}
