import { NextResponse } from 'next/server';
import { getCategories } from '@/services/server/catalog.repository';

export async function GET() {
  const categories = await getCategories();
  return NextResponse.json(
    { categories },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
