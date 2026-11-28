import { NextResponse } from 'next/server';
import { getProductBySlug } from '@/services/server/catalog.repository';

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const result = await getProductBySlug(slug);

  if (!result) {
    return NextResponse.json(
      { code: 'PRODUCT_NOT_FOUND', message: 'محصول مورد نظر یافت نشد.' },
      { status: 404 }
    );
  }

  return NextResponse.json(result, {
    status: 200,
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
