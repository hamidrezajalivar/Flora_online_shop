import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';
import { formatPersianDate, toPersianDigits } from '@/lib/formatters';
import { getBlogPostBySlug, getBlogPosts } from '@/services/server/catalog.repository';

export const revalidate = 300;

interface BlogDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#193D32] dark:text-[#BD8D55] hover:underline"
      >
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
        <span>بازگشت به مجله فلورا</span>
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#292D29]/65 dark:text-[#B4C2B7]">
          <span className="font-semibold text-[#193D32] dark:text-[#BD8D55]">{post.category}</span>
          <span aria-hidden="true">·</span>
          <span>{formatPersianDate(post.publishedAt)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums-fa">زمان مطالعه: {toPersianDigits(post.readTimeMinutes)} دقیقه</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-bold leading-snug text-[#193D32] dark:text-[#F5F0E6]">
          {post.title}
        </h1>

        <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7]">{post.author}</p>
      </header>

      <div className="relative aspect-[16/9] rounded-3xl overflow-hidden border border-[#E8E2D7] dark:border-[#243A32]">
        <SafeImage
          src={post.coverImage}
          alt={post.title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 896px"
          className="object-cover"
        />
      </div>

      <div className="space-y-5 text-base sm:text-lg leading-9 text-[#292D29]/90 dark:text-[#E5EBE6]">
        {post.content.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
