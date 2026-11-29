import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifySessionToken } from '@/lib/authCookie';
import {
  fetchProductDetailsByPost,
  getProducts,
  getProductsByIds,
} from '@/services/server/catalog.repository';
import type { BackendProductRequestDto, SortOption } from '@/types/flora';

const ALLOWED_SORT_OPTIONS = new Set<SortOption>([
  'popular',
  'newest',
  'price-asc',
  'price-desc',
  'rating',
]);

function parseOptionalNonNegativeNumber(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return parsed;
}

function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');

  if (idsParam !== null) {
    const ids = idsParam
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean)
      .slice(0, 50);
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

  const search = (searchParams.get('search') || '').trim().slice(0, 120);
  const category = (searchParams.get('category') || 'all').trim().slice(0, 64);
  const minPrice = parseOptionalNonNegativeNumber(searchParams.get('minPrice'));
  const maxPrice = parseOptionalNonNegativeNumber(searchParams.get('maxPrice'));
  const inStockOnly = searchParams.get('inStockOnly') === 'true';

  const rawSort = searchParams.get('sortBy') as SortOption | null;
  const sortBy: SortOption =
    rawSort && ALLOWED_SORT_OPTIONS.has(rawSort) ? rawSort : 'popular';

  const rawPageNo = searchParams.get('pageNo');
  const rawPage = searchParams.get('page');
  const parsedPageNo = parseOptionalNonNegativeNumber(rawPageNo);
  const parsedPage = parseOptionalNonNegativeNumber(rawPage);

  const pageNo =
    typeof parsedPageNo === 'number'
      ? Math.floor(parsedPageNo)
      : typeof parsedPage === 'number' && parsedPage >= 1
        ? Math.floor(parsedPage) - 1
        : 0;

  const rawPageSize = parseOptionalNonNegativeNumber(searchParams.get('pageSize'));
  const pageSize =
    typeof rawPageSize === 'number' && rawPageSize >= 1
      ? Math.min(50, Math.floor(rawPageSize))
      : 6;

  const result = await getProducts({
    search,
    category,
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
    pageNo,
    page: pageNo + 1,
    pageSize,
  });

  return NextResponse.json(result, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { code: 'FORBIDDEN_ORIGIN', message: 'درخواست از مبدا غیرمجاز است.' },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json()) as Partial<BackendProductRequestDto>;

    const productName = typeof body.productName === 'string' ? body.productName.trim() : '';
    const productDescription =
      typeof body.productDescription === 'string' ? body.productDescription.trim() : '';
    const productPrice = Number(body.productPrice);
    const productCount = Number(body.productCount);
    const categoryId = Number(body.categoryId);

    if (
      !productName ||
      productName.length > 200 ||
      productDescription.length > 2000 ||
      !Number.isFinite(productPrice) ||
      productPrice < 0 ||
      !Number.isFinite(productCount) ||
      productCount < 0 ||
      !Number.isFinite(categoryId) ||
      categoryId < 0
    ) {
      return NextResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: 'اطلاعات ارسالی محصول نامعتبر است.',
        },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    const { product, raw } = await fetchProductDetailsByPost(
      {
        productName,
        productPrice,
        productCount: Math.floor(productCount),
        productDescription,
        categoryId: Math.floor(categoryId),
      },
      session?.backendToken
    );

    return NextResponse.json(
      {
        ...raw,
        product,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { code: 'BAD_REQUEST', message: 'درخواست دریافت جزئیات محصول نامعتبر است.' },
      { status: 400 }
    );
  }
}
