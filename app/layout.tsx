import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Vazirmatn, Playfair_Display } from 'next/font/google';
import './globals.css';
import StoreProvider from '@/components/common/StoreProvider';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Header from '@/components/layout/Header';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ToastNotification from '@/components/common/ToastNotification';

const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('flora_theme_v1');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`;

export const metadata: Metadata = {
  title: 'FLORA — فروشگاه لوکس گل و گیاه',
  description:
    'فلورا؛ فروشگاه اینترنتی تخصصی گل و گیاه آپارتمانی، دسته‌گل‌های لوکس و اکسسوری‌های باغبانی با ارسال سریع به سراسر ایران',
  openGraph: {
    title: 'FLORA — فروشگاه لوکس گل و گیاه',
    description:
      'فلورا؛ فروشگاه اینترنتی تخصصی گل و گیاه آپارتمانی، دسته‌گل‌های لوکس و اکسسوری‌های باغبانی با ارسال سریع به سراسر ایران',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${vazirmatn.variable} ${playfair.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F5F0E6] dark:bg-[#0F1B17] text-[#292D29] dark:text-[#F3EFE6] transition-colors duration-200">
        <StoreProvider>
          <AnnouncementBar />
          <Header />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ToastNotification />
        </StoreProvider>
      </body>
    </html>
  );
}
