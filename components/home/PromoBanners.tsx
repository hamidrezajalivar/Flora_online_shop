import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';

export default function PromoBanners() {
  return (
    <section
      aria-label="پیشنهادهای ویژه فلورا"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Banner 1: Gift Curation */}
        <Link
          href="/categories/care-tools"
          className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#E8E2D7] dark:border-[#243A32] block"
        >
          <SafeImage
            src="/images/promo-gift.jpg"
            alt="پکیج‌های هدیه لوکس و اکسسوری‌های باغبانی فلورا"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-[#F5F0E6] space-y-2">
            <p className="text-xs font-medium text-[#BD8D55]">هدایای ماندگار و رسمی</p>
            <h3 className="text-xl sm:text-2xl font-bold">پکیج‌های هدیه و مه‌پاش برنجی</h3>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F0E6] group-hover:text-[#BD8D55] transition-colors pt-1">
              <span>مشاهده مجموعه هدایا</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
        </Link>

        {/* Banner 2: Indoor Sanctuary */}
        <Link
          href="/categories/houseplants"
          className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#E8E2D7] dark:border-[#243A32] block"
        >
          <SafeImage
            src="/images/promo-sanctuary.jpg"
            alt="گیاهان مقاوم و تصفیه‌کننده هوا برای فضای منزل"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-[#F5F0E6] space-y-2">
            <p className="text-xs font-medium text-[#91A995]">مناسب آپارتمان‌های کم‌نور و پرنور</p>
            <h3 className="text-xl sm:text-2xl font-bold">گیاهان تصفیه‌کننده هوا و مقاوم</h3>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F5F0E6] group-hover:text-[#BD8D55] transition-colors pt-1">
              <span>کشف گیاهان آپارتمانی</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
