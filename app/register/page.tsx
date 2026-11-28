import type { Metadata } from 'next';
import AccountPageClient from '@/components/account/AccountPageClient';

export const metadata: Metadata = {
  title: 'ثبت‌نام در فلورا | فلورا',
  description: 'ایجاد حساب کاربری جدید در فروشگاه گیاهان آپارتمانی و گل‌های لوکس فلورا.',
};

interface RegisterPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith('/') && !params.next.startsWith('//')
      ? params.next
      : '/account';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <header className="text-center space-y-2 max-w-xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          ساخت حساب کاربری فلورا
        </h1>
        <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7]">
          با عضویت در فلورا، سفارش‌ها و نشانی‌های تحویل خود را به‌سادگی مدیریت کنید.
        </p>
      </header>
      <AccountPageClient initialTab="register" redirectAfterAuth={nextPath} />
    </div>
  );
}
