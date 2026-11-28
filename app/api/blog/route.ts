import { NextResponse } from 'next/server';
import { getBlogPosts } from '@/services/server/catalog.repository';

export async function GET() {
  const posts = await getBlogPosts();
  return NextResponse.json(
    { posts },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    }
  );
}
