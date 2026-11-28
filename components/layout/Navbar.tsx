'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'صفحه اصلی' },
  { href: '/products', label: 'فروشگاه' },
  { href: '/categories/houseplants', label: 'دسته‌بندی‌ها', matchPrefix: '/categories' },
  { href: '/blog', label: 'بلاگ', matchPrefix: '/blog' },
  { href: '/about', label: 'درباره ما' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="ناوبری اصلی"
      className="hidden md:block bg-white/80 dark:bg-[#14231E]/90 border-b border-[#E8E2D7] dark:border-[#243A32]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-center gap-8">
        {NAV_ITEMS.map((item) => {
          const isActive = item.matchPrefix
            ? pathname.startsWith(item.matchPrefix)
            : pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 group ${
                isActive
                  ? 'text-[#193D32] dark:text-[#BD8D55]'
                  : 'text-[#292D29]/80 dark:text-[#D9E2DA] hover:text-[#193D32] dark:hover:text-[#F5F0E6]'
              }`}
            >
              <span>{item.label}</span>
              <span
                aria-hidden="true"
                className={`absolute bottom-0 right-0 left-0 h-0.5 bg-[#193D32] dark:bg-[#BD8D55] transition-transform duration-200 origin-right ${
                  isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                }`}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
