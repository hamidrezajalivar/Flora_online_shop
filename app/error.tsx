'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('FLORA route error:', error);
  }, [error]);

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <div className="w-16 h-16 rounded-full bg-[#B9755C]/15 text-[#B9755C] flex items-center justify-center mx-auto">
        <AlertCircle className="w-8 h-8" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
        خطایی در بارگذاری صفحه رخ داد
      </h1>
      <p className="text-sm leading-7 text-[#292D29]/75 dark:text-[#B4C2B7]">
        متأسفانه در پردازش درخواست شما مشکلی پیش آمد. می‌توانید دوباره تلاش کنید یا به صفحه اصلی بازگردید.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={reset}
          className="h-11 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>تلاش مجدد</span>
        </button>
        <Link
          href="/"
          className="h-11 px-6 rounded-xl border border-[#E8E2D7] dark:border-[#243A32] text-sm font-medium inline-flex items-center"
        >
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
