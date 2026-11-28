import Link from 'next/link';
import { ArrowLeft, Leaf, ShieldCheck, Sprout } from 'lucide-react';
import SafeImage from '@/components/common/SafeImage';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
      {/* Brand Story Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-3xl overflow-hidden bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32]">
        <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center gap-5">
          <p className="text-xs font-medium text-[#BD8D55]">داستان شکل‌گیری فلورا</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#193D32] dark:text-[#F5F0E6] leading-snug">
            پیوند طبیعت زنده با ظرافت معماری ایرانی
          </h1>
          <p className="text-sm sm:text-base leading-8 text-[#292D29]/80 dark:text-[#D9E2DA]">
            فلورا با باور به اینکه حضور گیاهان سالم و گل‌های اصیل می‌تواند ریتم زندگی روزمره را آرام‌تر و زیباتر کند، فعالیت خود را به‌عنوان یک آتلیه تخصصی گیاهان آپارتمانی و گل‌آرایی لوکس در تهران آغاز کرد.
          </p>
          <p className="text-sm sm:text-base leading-8 text-[#292D29]/80 dark:text-[#D9E2DA]">
            تمامی گیاهان پیش از ارسال در گلخانه‌های اختصاصی فلورا زیر نظر کارشناسان گیاه‌پزشکی سازگار می‌شوند تا در فضای منزل یا دفتر کار شما بالاترین ماندگاری و طراوت را داشته باشند.
          </p>
          <div className="pt-2">
            <Link
              href="/products"
              className="h-11 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center gap-2"
            >
              <span>مشاهده کلکسیون محصولات</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 relative min-h-[300px]">
          <SafeImage
            src="/images/promo-sanctuary.jpg"
            alt="گالری گیاهان فلورا در نور طبیعی"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Brand Values */}
      <section aria-labelledby="values-heading" className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2
            id="values-heading"
            className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]"
          >
            اصول کیفیت در آتلیه فلورا
          </h2>
          <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7]">
            هر گیاه و دسته‌گل با استانداردهای دقیق زیبایی‌شناسی و سلامت گیاهی آماده می‌شود.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Sprout,
              title: 'پرورش و سازگاری گلخانه‌ای',
              text: 'گیاهان پس از انتخاب از برترین مزارع، دوره تطبیق با نور و رطوبت آپارتمان را در گلخانه فلورا می‌گذرانند.',
            },
            {
              icon: Leaf,
              title: 'گلدان‌های دست‌ساز و خاک تخصصی',
              text: 'به‌جای گلدان‌های پلاستیکی موقت، هر اثر با ترکیب خاک مهندسی‌شده و گلدان‌های سرامیکی یا سنگی اصیل عرضه می‌شود.',
            },
            {
              icon: ShieldCheck,
              title: 'همراهی پس از خرید',
              text: 'کارت شناسنامه نگهداری اختصاصی همراه محصول ارسال می‌شود و تیم گیاه‌پزشکی ما همواره پاسخ‌گوی سوالات شماست.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F5F0E6] dark:bg-[#1F352E] text-[#193D32] dark:text-[#BD8D55] flex items-center justify-center">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#193D32] dark:text-[#F5F0E6]">
                  {item.title}
                </h3>
                <p className="text-sm leading-7 text-[#292D29]/80 dark:text-[#D9E2DA]">
                  {item.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
