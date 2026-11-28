import CheckoutPageClient from '@/components/cart/CheckoutPageClient';

export default function CheckoutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="space-y-1.5 border-b border-[#E8E2D7] dark:border-[#243A32] pb-5">
        <p className="text-xs font-medium text-[#BD8D55]">ارسال مطمئن با بسته‌بندی تخصصی</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          تکمیل خرید و اطلاعات ارسال
        </h1>
      </div>

      <CheckoutPageClient />
    </div>
  );
}
