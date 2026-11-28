import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import ContactFormClient from '@/components/contact/ContactFormClient';
import { toPersianDigits } from '@/lib/formatters';

export default function ContactPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      <div className="space-y-2 border-b border-[#E8E2D7] dark:border-[#243A32] pb-6">
        <p className="text-xs font-medium text-[#BD8D55]">پاسخ‌گویی سریع و مشاوره تخصصی</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          تماس با گالری فلورا
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          {[
            {
              icon: MapPin,
              title: 'نشانی گالری و آتلیه گل فلورا',
              detail: 'تهران، خیابان فرشته، نبش کوچه مریم، گالری گیاهان فلورا',
            },
            {
              icon: Phone,
              title: 'تلفن تماس و مشاوره',
              detail: toPersianDigits('021-22658400'),
              ltr: true,
            },
            {
              icon: Mail,
              title: 'پست الکترونیک',
              detail: 'hello@flora-botanical.ir',
              ltr: true,
            },
            {
              icon: Clock,
              title: 'ساعات بازدید گالری',
              detail: 'همه‌روزه از ساعت ۱۰:۰۰ تا ۲۰:۳۰ (حتی روزهای تعطیل)',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F5F0E6] dark:bg-[#1F352E] text-[#193D32] dark:text-[#BD8D55] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm font-bold text-[#193D32] dark:text-[#F5F0E6]">
                    {item.title}
                  </h2>
                  <p
                    dir={item.ltr ? 'ltr' : undefined}
                    className="text-sm text-[#292D29]/80 dark:text-[#D9E2DA] leading-6"
                  >
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7">
          <ContactFormClient />
        </div>
      </div>
    </div>
  );
}
