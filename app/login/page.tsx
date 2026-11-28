import type { Metadata } from 'next';
import AccountPageClient from '@/components/account/AccountPageClient';

export const metadata: Metadata = {
  title: 'ورود به حساب کاربری | فلورا',
  description: 'ورود امن مبتنی بر کوکی HttpOnly به حساب کاربری فروشگاه گیاهان لوکس فلورا.',
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const nextPath =
    params.next && params.next.startsWith('/') && !params.next.startsWith('//')
      ? params.next
      : '/account';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8">
      <header className="text-center space-y-2 max-w-xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          ورود به حساب کاربری فلورا
        </h1>
        <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7]">
          نشست کاربری شما به‌صورت امن و مبتنی بر کوکی رمزنگاری‌شده ذخیره می‌شود.
        </p>
      </header>
      <AccountPageClient initialTab="login" redirectAfterAuth={nextPath} />
    </div>
  );
}
