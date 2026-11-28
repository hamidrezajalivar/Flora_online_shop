'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearCart } from '@/store/slices/cartSlice';
import { showToast } from '@/store/slices/uiSlice';
import { calculateCartTotals } from '@/lib/catalog';
import { formatToman, toPersianDigits } from '@/lib/formatters';
import { orderService } from '@/services/order.service';
import type { Order } from '@/types/flora';

const DELIVERY_SLOTS = [
  'صبح (ساعت ۹ تا ۱۳)',
  'عصر (ساعت ۱۵ تا ۱۹)',
  'ارسال فوری آتلیه (کمتر از ۳ ساعت در تهران)',
];

export default function CheckoutPageClient() {
  const dispatch = useAppDispatch();
  const { items, couponCode } = useAppSelector((state) => state.cart);
  const user = useAppSelector((state) => state.auth.user);

  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('تهران');
  const [city, setCity] = useState('تهران');
  const [postalAddress, setPostalAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE_GATEWAY' | 'CASH_ON_DELIVERY'>(
    'ONLINE_GATEWAY'
  );
  const [giftNote, setGiftNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!user) return;
    const defaultAddress = user.addresses.find((a) => a.isDefault) || user.addresses[0];
    setRecipientName((prev) => prev || defaultAddress?.recipientName || user.fullName);
    setPhone((prev) => prev || defaultAddress?.phone || user.phone);
    if (defaultAddress) {
      setProvince((prev) => (prev === 'تهران' ? defaultAddress.province : prev));
      setCity((prev) => (prev === 'تهران' ? defaultAddress.city : prev));
      setPostalAddress((prev) => prev || defaultAddress.postalAddress);
      setPostalCode((prev) => prev || defaultAddress.postalCode);
    }
  }, [user]);

  const totals = calculateCartTotals(items, couponCode);

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-8 sm:p-10 space-y-6 text-center">
        <div className="w-16 h-16 rounded-full bg-[#193D32] text-[#BD8D55] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#BD8D55]">سفارش شما با موفقیت ثبت شد</p>
          <h2 className="text-2xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
            شماره پیگیری: <span dir="ltr">{confirmedOrder.orderNumber}</span>
          </h2>
          <p className="text-sm leading-7 text-[#292D29]/75 dark:text-[#B4C2B7]">
            سفارش شما در گلخانه فلورا در حال آماده‌سازی و کنترل کیفیت است و در بازه «{confirmedOrder.deliverySlot}» ارسال خواهد شد.
          </p>
        </div>

        <div className="rounded-2xl bg-[#F5F0E6]/70 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] p-5 text-right space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-[#292D29]/70 dark:text-[#B4C2B7]">تحویل‌گیرنده:</span>
            <span className="font-medium">{confirmedOrder.shippingAddress.recipientName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#292D29]/70 dark:text-[#B4C2B7]">مقصد:</span>
            <span className="font-medium">
              {confirmedOrder.shippingAddress.city}، {confirmedOrder.shippingAddress.postalAddress}
            </span>
          </div>
          <div className="flex justify-between tabular-nums-fa">
            <span className="text-[#292D29]/70 dark:text-[#B4C2B7]">مبلغ کل:</span>
            <span className="font-bold text-[#193D32] dark:text-[#BD8D55]">
              {formatToman(confirmedOrder.total)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/account"
            className="h-11 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center"
          >
            مشاهده تاریخچه سفارش‌ها
          </Link>
          <Link
            href="/products"
            className="h-11 px-6 rounded-xl border border-[#E8E2D7] dark:border-[#243A32] text-sm font-medium inline-flex items-center"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-10 text-center space-y-4">
        <h2 className="text-lg font-bold text-[#193D32] dark:text-[#F5F0E6]">
          سبد خرید شما برای تسویه حساب خالی است
        </h2>
        <p className="text-sm text-[#292D29]/75 dark:text-[#B4C2B7]">
          ابتدا گیاه یا دسته‌گل مورد نظر خود را به سبد خرید اضافه کنید.
        </p>
        <Link
          href="/products"
          className="h-11 px-6 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold inline-flex items-center"
        >
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (recipientName.trim().length < 3 || !/^09\d{9}$/.test(phone.trim()) || postalAddress.trim().length < 8) {
      setError('لطفاً نام تحویل‌گیرنده، شماره موبایل ۱۱ رقمی (با ۰۹) و نشانی کامل پستی را دقیق وارد کنید.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await orderService.createOrder({
        items,
        couponCode: couponCode || undefined,
        shippingAddress: {
          title: 'نشانی تحویل',
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          province: province.trim(),
          city: city.trim(),
          postalAddress: postalAddress.trim(),
          postalCode: postalCode.trim(),
        },
        deliverySlot,
        paymentMethod,
        giftNote: giftNote.trim() || undefined,
      });
      setConfirmedOrder(order);
      dispatch(clearCart());
      dispatch(showToast({ message: `سفارش ${order.orderNumber} با موفقیت ثبت شد.`, tone: 'success' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت سفارش با خطا مواجه شد.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-8 space-y-6">
        {/* Saved Addresses Shortcut if Logged In */}
        {user && user.addresses.length > 0 && (
          <div className="p-5 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-3">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-[#193D32] dark:text-[#BD8D55]">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>انتخاب از نشانی‌های ذخیره‌شده</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {user.addresses.map((addr) => (
                <button
                  key={addr.id}
                  type="button"
                  onClick={() => {
                    setRecipientName(addr.recipientName);
                    setPhone(addr.phone);
                    setProvince(addr.province);
                    setCity(addr.city);
                    setPostalAddress(addr.postalAddress);
                    setPostalCode(addr.postalCode);
                  }}
                  className="text-right p-3.5 rounded-xl border border-[#E8E2D7] dark:border-[#243A32] hover:border-[#193D32] dark:hover:border-[#BD8D55] transition-colors space-y-1"
                >
                  <p className="text-sm font-semibold">{addr.title}</p>
                  <p className="text-xs text-[#292D29]/70 dark:text-[#B4C2B7] line-clamp-2">
                    {addr.city}، {addr.postalAddress}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Shipping Address Fields */}
        <section className="p-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-4">
          <h2 className="text-lg font-bold text-[#193D32] dark:text-[#F5F0E6]">
            مشخصات گیرنده و نشانی ارسال
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="checkout-name" className="block text-xs font-medium">
                نام و نام خانوادگی تحویل‌گیرنده
              </label>
              <input
                id="checkout-name"
                type="text"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="مثلاً سارا احمدی"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-phone" className="block text-xs font-medium">
                شماره موبایل (۱۱ رقم)
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-province" className="block text-xs font-medium">
                استان
              </label>
              <input
                id="checkout-province"
                type="text"
                required
                value={province}
                onChange={(e) => setProvince(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-city" className="block text-xs font-medium">
                شهر
              </label>
              <input
                id="checkout-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="checkout-address" className="block text-xs font-medium">
              نشانی دقیق پستی
            </label>
            <textarea
              id="checkout-address"
              rows={2}
              required
              value={postalAddress}
              onChange={(e) => setPostalAddress(e.target.value)}
              placeholder="خیابان، کوچه، پلاک، طبقه و واحد..."
              className="w-full p-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="checkout-postal-code" className="block text-xs font-medium">
                کد پستی (اختیاری)
              </label>
              <input
                id="checkout-postal-code"
                type="text"
                dir="ltr"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="1964912345"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-gift-note" className="block text-xs font-medium">
                متن کارت هدیه فلورا (اختیاری)
              </label>
              <input
                id="checkout-gift-note"
                type="text"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="پیام اختصاصی روی کارت کتان..."
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              />
            </div>
          </div>
        </section>

        {/* Delivery Slot & Payment */}
        <section className="p-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-5">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#193D32] dark:text-[#F5F0E6] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#BD8D55]" aria-hidden="true" />
              <span>انتخاب زمان تحویل</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DELIVERY_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setDeliverySlot(slot)}
                  className={`p-3 rounded-xl border text-xs sm:text-sm font-medium text-right transition-colors ${
                    deliverySlot === slot
                      ? 'bg-[#193D32] text-[#F5F0E6] border-[#193D32]'
                      : 'border-[#E8E2D7] dark:border-[#243A32] hover:border-[#193D32]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E8E2D7] dark:border-[#243A32]">
            <h2 className="text-base font-bold text-[#193D32] dark:text-[#F5F0E6] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#BD8D55]" aria-hidden="true" />
              <span>روش پرداخت</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('ONLINE_GATEWAY')}
                className={`p-4 rounded-xl border text-right transition-colors space-y-1 ${
                  paymentMethod === 'ONLINE_GATEWAY'
                    ? 'bg-[#193D32] text-[#F5F0E6] border-[#193D32]'
                    : 'border-[#E8E2D7] dark:border-[#243A32]'
                }`}
              >
                <p className="text-sm font-semibold">پرداخت آنلاین بانکی</p>
                <p className="text-xs opacity-80">کلیه کارت‌های عضو شبکه شتاب</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                className={`p-4 rounded-xl border text-right transition-colors space-y-1 ${
                  paymentMethod === 'CASH_ON_DELIVERY'
                    ? 'bg-[#193D32] text-[#F5F0E6] border-[#193D32]'
                    : 'border-[#E8E2D7] dark:border-[#243A32]'
                }`}
              >
                <p className="text-sm font-semibold">پرداخت در محل (کارت‌خوان)</p>
                <p className="text-xs opacity-80">ویژه سفارش‌های شهر تهران هنگام تحویل</p>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Summary & Submit */}
      <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-6 space-y-5 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold text-[#193D32] dark:text-[#F5F0E6] border-b border-[#E8E2D7] dark:border-[#243A32] pb-3.5">
          فاکتور نهایی
        </h2>

        <ul className="space-y-2.5 text-xs">
          {items.map((item) => (
            <li key={item.productId} className="flex items-center justify-between gap-2 tabular-nums-fa">
              <span className="truncate">
                {item.name} × {toPersianDigits(item.quantity)}
              </span>
              <span className="font-medium shrink-0">
                {formatToman(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-2.5 text-sm tabular-nums-fa border-t border-[#E8E2D7] dark:border-[#243A32] pt-4">
          <div className="flex justify-between">
            <span className="text-[#292D29]/70 dark:text-[#B4C2B7]">جمع کالاها</span>
            <span>{formatToman(totals.subtotal)}</span>
          </div>
          {totals.couponDiscount > 0 && (
            <div className="flex justify-between text-[#B9755C]">
              <span>تخفیف ({totals.couponCode})</span>
              <span>{formatToman(totals.couponDiscount)} −</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#292D29]/70 dark:text-[#B4C2B7]">هزینه ارسال</span>
            <span>{totals.shippingCost === 0 ? 'رایگان' : formatToman(totals.shippingCost)}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-[#E8E2D7] dark:border-[#243A32] text-base font-bold text-[#193D32] dark:text-[#F5F0E6]">
            <span>مبلغ نهایی</span>
            <span>{formatToman(totals.total)}</span>
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-[#B9755C] font-medium leading-6">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#122D25] dark:hover:bg-[#CDA06A] transition-colors disabled:opacity-50"
        >
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>{submitting ? 'در حال ثبت سفارش...' : 'تایید و ثبت نهایی سفارش'}</span>
        </button>
      </aside>
    </form>
  );
}
