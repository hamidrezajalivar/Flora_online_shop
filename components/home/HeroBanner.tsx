import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';

export default function HeroBanner() {
  return (
    <section
      aria-label="معرفی گالری فلورا"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8"
    >
      <div className="relative rounded-3xl overflow-hidden border border-[#E8E2D7] dark:border-[#243A32] bg-[#EDE5D6] dark:bg-[#162621]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[460px] lg:min-h-[540px]">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-center gap-6 order-2 lg:order-1">
            <p className="text-xs sm:text-sm font-medium text-[#193D32] dark:text-[#91A995] tracking-wide">
              گالری تخصصی گل و گیاه آپارتمانی · تهران و سراسر ایران
            </p>

            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.3] text-[#193D32] dark:text-[#F5F0E6]">
              طراوت طبیعت در کنار شما...
            </h1>

            <p className="text-base sm:text-lg leading-8 text-[#292D29]/80 dark:text-[#D9E2DA] max-w-md">
              انواع گل و گیاه با کیفیت و ارسال سریع در بسته‌بندی ایمن؛ انتخاب‌شده برای خانه‌های روشن و فضاهای آرام.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/products"
                className="h-12 px-7 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center gap-2.5 hover:bg-[#122D25] dark:hover:bg-[#CDA06A] transition-colors whitespace-nowrap shrink-0"
              >
                <span>مشاهده محصولات</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href="/blog"
                className="h-12 px-5 rounded-xl border border-[#193D32]/25 dark:border-[#91A995]/30 text-[#193D32] dark:text-[#F5F0E6] text-sm font-medium inline-flex items-center hover:bg-white/70 dark:hover:bg-[#1F352E] transition-colors whitespace-nowrap shrink-0"
              >
                راهنمای نگهداری
              </Link>
            </div>
          </div>

          {/* Botanical Photography Column */}
          <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] lg:min-h-full order-1 lg:order-2">
            <SafeImage
              src="/images/hero-living.jpg"
              alt="فضای داخلی روشن با درخت زیتون و فیکوس لیراتا در گلدان‌های سرامیکی فلورا"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
