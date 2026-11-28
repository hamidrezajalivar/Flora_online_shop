import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toPersianDigits } from '@/lib/formatters';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <p className="text-4xl font-bold text-[#BD8D55] tabular-nums-fa">
        {toPersianDigits(404)}
      </p>
      <h1 className="text-2xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
        صفحه مورد نظر یافت نشد
      </h1>
      <p className="text-sm leading-7 text-[#292D29]/75 dark:text-[#B4C2B7]">
        احتمالاً نشانی واردشده تغییر کرده یا این گیاه از کلکسیون فصلی خارج شده است.
      </p>
      <Link
        href="/"
        className="h-11 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center gap-2"
      >
        <span>بازگشت به صفحه اصلی</span>
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
