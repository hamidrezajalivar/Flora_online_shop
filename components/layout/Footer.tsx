'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Leaf, Mail, MapPin, Phone } from 'lucide-react';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { toPersianDigits } from '@/lib/formatters';

export default function Footer() {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      dispatch(showToast({ message: 'لطفاً یک نشانی ایمیل معتبر وارد کنید.', tone: 'error' }));
      return;
    }
    setSubscribed(true);
    setEmail('');
    dispatch(showToast({ message: 'عضویت شما در خبرنامه فلورا با موفقیت ثبت شد.', tone: 'success' }));
  };

  return (
    <footer className="bg-[#193D32] text-[#F5F0E6] border-t border-[#285A4B] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#245345] flex items-center justify-center border border-[#BD8D55]/40">
                <Leaf className="w-5 h-5 text-[#BD8D55]" aria-hidden="true" />
              </span>
              <span className="font-flora-brand text-2xl font-semibold tracking-[0.18em] text-[#F5F0E6]">
                FLORA
              </span>
            </Link>
            <p className="text-base font-medium text-[#BD8D55]">
              FLORA؛ زندگی سبزتر، زیباتر
            </p>
            <p className="text-sm leading-7 text-[#F5F0E6]/80 max-w-sm">
              فلورا، گالری تخصصی گل‌های تازه و گیاهان آپارتمانی کلکسیونی در ایران؛ پیوند هنر گل‌آرایی معاصر با آرامش طبیعت زنده در فضای زندگی شما.
            </p>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-sm font-semibold text-[#BD8D55]">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-sm text-[#F5F0E6]/85">
              <li>
                <Link href="/products" className="hover:text-[#BD8D55] transition-colors">
                  فروشگاه محصولات
                </Link>
              </li>
              <li>
                <Link href="/categories/houseplants" className="hover:text-[#BD8D55] transition-colors">
                  گیاهان آپارتمانی
                </Link>
              </li>
              <li>
                <Link href="/categories/cut-bouquets" className="hover:text-[#BD8D55] transition-colors">
                  دسته‌گل‌های لوکس
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[#BD8D55] transition-colors">
                  مجله گیاه‌شناسی
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#BD8D55] transition-colors">
                  درباره فلورا
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-[#BD8D55]">ارتباط با آتلیه فلورا</h3>
            <ul className="space-y-3 text-sm text-[#F5F0E6]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#91A995] shrink-0 mt-1" aria-hidden="true" />
                <span className="leading-6">تهران، خیابان فرشته، گالری گیاهان فلورا</span>
              </li>
              <li className="flex items-center gap-2.5 tabular-nums-fa">
                <Phone className="w-4 h-4 text-[#91A995] shrink-0" aria-hidden="true" />
                <span dir="ltr">{toPersianDigits('021-22658400')}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#91A995] shrink-0" aria-hidden="true" />
                <span>hello@flora-botanical.ir</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-[#BD8D55]">خبرنامه فصل و نگهداری</h3>
            <p className="text-sm leading-6 text-[#F5F0E6]/80">
              نکات فصلی مراقبت از گیاهان و معرفی کلکسیون‌های جدید را دریافت کنید.
            </p>
            <form onSubmit={handleNewsletter} className="space-y-2.5">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                ایمیل خود را وارد کنید
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ایمیل شما..."
                className="w-full h-11 px-3.5 rounded-xl bg-[#122D25] border border-[#2C6252] text-sm text-[#F5F0E6] placeholder:text-[#91A995]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BD8D55]"
              />
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#BD8D55] text-[#193D32] text-sm font-semibold hover:bg-[#CDA06A] transition-colors"
              >
                {subscribed ? 'عضویت با موفقیت انجام شد' : 'عضویت در خبرنامه'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#285A4B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F5F0E6]/70">
          <p>© ۱۴۰۵ فروشگاه لوکس گل و گیاه فلورا — تمامی حقوق محفوظ است.</p>
          <div className="flex items-center gap-5">
            <Link href="/contact" className="hover:text-[#F5F0E6] transition-colors">
              پشتیبانی مشتریان
            </Link>
            <Link href="/account" className="hover:text-[#F5F0E6] transition-colors">
              پیگیری سفارش
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
