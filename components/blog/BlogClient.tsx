'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import type { BlogPost } from '@/types/flora';
import SafeImage from '@/components/common/SafeImage';
import { formatPersianDate, toPersianDigits } from '@/lib/formatters';

interface BlogClientProps {
  posts: BlogPost[];
}

export default function BlogClient({ posts }: BlogClientProps) {
  const categories = ['همه مقالات', ...Array.from(new Set(posts.map((p) => p.category)))];
  const [selectedCategory, setSelectedCategory] = useState('همه مقالات');

  const filtered =
    selectedCategory === 'همه مقالات'
      ? posts
      : posts.filter((p) => p.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Interactive Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`h-10 px-4 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === cat
                ? 'bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17]'
                : 'bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] hover:border-[#193D32]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filtered.map((post, index) => (
          <article
            key={post.id}
            className="group rounded-3xl overflow-hidden bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <Link href={`/blog/${post.slug}`} className="relative aspect-[16/10] w-full overflow-hidden block">
              <SafeImage
                src={post.coverImage}
                alt={post.title}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </Link>

            <div className="p-6 sm:p-7 flex flex-col flex-1 gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#292D29]/60 dark:text-[#B4C2B7]">
                <span className="font-medium text-[#193D32] dark:text-[#BD8D55]">
                  {post.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatPersianDate(post.publishedAt)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums-fa">
                  مطالعه {toPersianDigits(post.readTimeMinutes)} دقیقه
                </span>
              </div>

              <Link
                href={`/blog/${post.slug}`}
                className="text-xl font-bold leading-8 text-[#193D32] dark:text-[#F5F0E6] group-hover:text-[#BD8D55] transition-colors"
              >
                {post.title}
              </Link>

              <p className="text-sm leading-7 text-[#292D29]/80 dark:text-[#D9E2DA] flex-1">
                {post.excerpt}
              </p>

              <div className="pt-3 border-t border-[#E8E2D7] dark:border-[#243A32] flex items-center justify-between gap-4">
                <span className="text-xs text-[#292D29]/65 dark:text-[#B4C2B7]">{post.author}</span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-sm font-semibold text-[#193D32] dark:text-[#BD8D55] inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>خواندن مقاله</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
