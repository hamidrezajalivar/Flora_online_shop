import { NextResponse } from 'next/server';
import { getProducts, getProductsByIds } from '@/services/server/catalog.repository';
import type { SortOption } from '@/types/flora';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');

  if (idsParam !== null) {
    const ids = idsParam
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    const items = await getProductsByIds(ids);
    return NextResponse.json(
      { items },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  }

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const minPriceParam = searchParams.get('minPrice');
  const maxPriceParam = searchParams.get('maxPrice');
  const inStockOnly = searchParams.get('inStockOnly') === 'true';
  const sortBy = (searchParams.get('sortBy') as SortOption) || 'popular';
  const page = Number(searchParams.get('page') || '1');
  const pageSize = Number(searchParams.get('pageSize') || '9');

  const result = await getProducts({
    search,
    category,
    minPrice: minPriceParam ? Number(minPriceParam) : undefined,
    maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
    inStockOnly,
    sortBy,
    page: Number.isNaN(page) ? 1 : page,
    pageSize: Number.isNaN(pageSize) ? 9 : pageSize,
  });

  return NextResponse.json(result, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
