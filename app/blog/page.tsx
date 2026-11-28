import BlogClient from '@/components/blog/BlogClient';
import { getBlogPosts } from '@/services/server/catalog.repository';

export const revalidate = 300;

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="space-y-2 border-b border-[#E8E2D7] dark:border-[#243A32] pb-6">
        <p className="text-xs font-medium text-[#BD8D55]">مجله تخصصی گیاه‌شناسی و طراحی سبز</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          بلاگ و راهنمای نگهداری گیاهان
        </h1>
        <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7] max-w-2xl">
          مقالات علمی و کاربردی از تیم گیاه‌پزشکی و گل‌آرایی فلورا برای افزایش طول عمر و شادابی گیاهان شما.
        </p>
      </div>

      <BlogClient posts={posts} />
    </div>
  );
}
