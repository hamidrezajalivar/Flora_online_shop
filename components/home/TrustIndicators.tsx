import { Headphones, ShieldCheck, Truck } from 'lucide-react';

const SERVICES = [
  {
    icon: Truck,
    title: 'ارسال سریع',
    description: 'تحویل همان‌روز در تهران با ناوگان دمای کنترل‌شده و بسته‌بندی ایمن به سراسر ایران',
  },
  {
    icon: ShieldCheck,
    title: 'پرداخت امن',
    description: 'درگاه پرداخت بانکی رمزنگاری‌شده به همراه امکان پرداخت در محل برای سفارش‌های تهران',
  },
  {
    icon: Headphones,
    title: 'پشتیبانی ۲۴ ساعته',
    description: 'مشاوره رایگان با کارشناسان گیاه‌پزشکی فلورا پیش و پس از خرید گیاه',
  },
];

export default function TrustIndicators() {
  return (
    <section
      aria-label="تعهدات و خدمات فلورا"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <div
              key={service.title}
              className="flex items-start gap-4 p-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32]"
            >
              <div className="w-12 h-12 rounded-xl bg-[#F5F0E6] dark:bg-[#1F352E] text-[#193D32] dark:text-[#BD8D55] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-[#193D32] dark:text-[#F5F0E6]">
                  {service.title}
                </h3>
                <p className="text-sm leading-6 text-[#292D29]/75 dark:text-[#B4C2B7]">
                  {service.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
