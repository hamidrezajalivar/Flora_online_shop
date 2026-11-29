import { NextResponse } from 'next/server';
import { getCategoriesPage } from '@/services/server/catalog.repository';

function parseOptionalNonNegativeNumber(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === '') return undefined;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return undefined;
  return parsed;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsedPageNo = parseOptionalNonNegativeNumber(searchParams.get('pageNo'));
  const parsedPage = parseOptionalNonNegativeNumber(searchParams.get('page'));
  const parsedPageSize = parseOptionalNonNegativeNumber(searchParams.get('pageSize'));
  const includeDeleted = searchParams.get('includeDeleted') === 'true';

  const pageNo =
    typeof parsedPageNo === 'number'
      ? Math.floor(parsedPageNo)
      : typeof parsedPage === 'number' && parsedPage >= 1
        ? Math.floor(parsedPage) - 1
        : 0;

  const pageSize =
    typeof parsedPageSize === 'number' && parsedPageSize >= 1
      ? Math.min(50, Math.floor(parsedPageSize))
      : 20;

  const result = await getCategoriesPage({
    pageNo,
    pageSize,
    includeDeleted,
  });

  return NextResponse.json(
    {
      categories: result.items,
      ...result,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
