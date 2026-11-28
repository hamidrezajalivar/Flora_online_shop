'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { contactService } from '@/services/contact.service';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';

export default function ContactFormClient() {
  const dispatch = useAppDispatch();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('مشاوره انتخاب گیاه');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2 || !/^09\d{9}$/.test(phone.trim()) || message.trim().length < 5) {
      setError('لطفاً نام، شماره موبایل معتبر (۱۱ رقمی با ۰۹) و متن پیام را کامل وارد کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await contactService.submitInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });
      setSubmittedRef(res.referenceCode);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      dispatch(showToast({ message: res.message, tone: 'success' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ارسال پیام با خطا مواجه شد.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="p-8 rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-4 text-center">
        <div className="w-14 h-14 rounded-full bg-[#193D32] text-[#BD8D55] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
          پیام شما با موفقیت ثبت شد
        </h2>
        <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7]">
          کد پیگیری درخواست: <span dir="ltr" className="font-mono font-semibold">{submittedRef}</span>
        </p>
        <button
          type="button"
          onClick={() => setSubmittedRef(null)}
          className="h-10 px-5 rounded-xl border border-[#193D32] dark:border-[#BD8D55] text-sm font-medium"
        >
          ارسال پیام جدید
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-5"
    >
      <h2 className="text-xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
        ارسال پیام به کارشناسان فلورا
      </h2>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#B9755C]">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="block text-xs font-medium">
            نام و نام خانوادگی
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلاً نگین کریمی"
            className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-phone" className="block text-xs font-medium">
            شماره موبایل
          </label>
          <input
            id="contact-phone"
            type="tel"
            dir="ltr"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="09123456789"
            className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="block text-xs font-medium">
            ایمیل (اختیاری)
          </label>
          <input
            id="contact-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-subject" className="block text-xs font-medium">
            موضوع گفتگو
          </label>
          <select
            id="contact-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
          >
            <option value="مشاوره انتخاب گیاه">مشاوره انتخاب گیاه برای فضا</option>
            <option value="طراحی فضای سبز اداری و تجاری">سفارش سازمانی و طراحی فضای سبز</option>
            <option value="پیگیری سفارش">پیگیری سفارش ثبت‌شده</option>
            <option value="گیاه‌پزشکی و نگهداری">مشاوره گیاه‌پزشکی</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="block text-xs font-medium">
          متن پیام شما
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="سوال یا توضیحات خود را درباره فضا، نور محیط یا سفارش بنویسید..."
          className="w-full p-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="h-12 px-7 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#122D25] transition-colors disabled:opacity-50"
      >
        <Send className="w-4 h-4" aria-hidden="true" />
        <span>{submitting ? 'در حال ارسال...' : 'ارسال پیام'}</span>
      </button>
    </form>
  );
}
