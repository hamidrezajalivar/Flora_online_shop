'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, MapPin, Package, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  addUserAddress,
  clearAuthError,
  deleteUserAddress,
  loginUser,
  logoutUser,
  registerUser,
} from '@/store/slices/authSlice';
import { showToast } from '@/store/slices/uiSlice';
import { orderService } from '@/services/order.service';
import { formatPersianDate, formatToman, toPersianDigits } from '@/lib/formatters';
import type { Order } from '@/types/flora';

interface AccountPageClientProps {
  initialTab?: 'login' | 'register';
  redirectAfterAuth?: string;
}

function getSafeRedirect(target?: string): string | null {
  if (!target) return null;
  if (!target.startsWith('/') || target.startsWith('//')) return null;
  return target;
}

export default function AccountPageClient({
  initialTab = 'login',
  redirectAfterAuth,
}: AccountPageClientProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);

  const [authTab, setAuthTab] = useState<'login' | 'register'>(initialTab);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [clientValidationError, setClientValidationError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<'profile' | 'orders' | 'addresses'>('profile');
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrTitle, setAddrTitle] = useState('');
  const [addrCity, setAddrCity] = useState('تهران');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrPostal, setAddrPostal] = useState('');
  const [savingAddress, setSavingAddress] = useState(false);
  const [deletingAddressId, setDeletingAddressId] = useState<string | null>(null);

  useEffect(() => {
    setAuthTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!user) return;
    const safeTarget = getSafeRedirect(redirectAfterAuth);
    if (safeTarget) {
      router.replace(safeTarget);
      return;
    }

    let active = true;
    setOrdersLoading(true);
    orderService
      .getMyOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, redirectAfterAuth, router]);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setClientValidationError(null);
    dispatch(clearAuthError());

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim()) || loginPassword.length < 6) {
      setClientValidationError('لطفاً ایمیل معتبر و رمز عبور حداقل ۶ کاراکتری وارد کنید.');
      return;
    }

    const result = await dispatch(
      loginUser({ email: loginEmail.trim(), password: loginPassword })
    );
    if (loginUser.fulfilled.match(result)) {
      dispatch(showToast({ message: `خوش آمدید، ${result.payload.fullName}`, tone: 'success' }));
      const safeTarget = getSafeRedirect(redirectAfterAuth);
      if (safeTarget) {
        router.replace(safeTarget);
      }
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setClientValidationError(null);
    dispatch(clearAuthError());

    if (regName.trim().length < 3) {
      setClientValidationError('نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setClientValidationError('نشانی ایمیل واردشده معتبر نیست.');
      return;
    }
    if (!/^09\d{9}$/.test(regPhone.trim())) {
      setClientValidationError('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
      return;
    }
    if (regPassword.length < 6) {
      setClientValidationError('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    const result = await dispatch(
      registerUser({
        fullName: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        password: regPassword,
      })
    );
    if (registerUser.fulfilled.match(result)) {
      dispatch(showToast({ message: 'حساب کاربری شما با موفقیت ایجاد شد.', tone: 'success' }));
      const safeTarget = getSafeRedirect(redirectAfterAuth);
      if (safeTarget) {
        router.replace(safeTarget);
      }
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(showToast({ message: 'با موفقیت از حساب کاربری خارج شدید.', tone: 'info' }));
  };

  const handleAddAddress = async (e: FormEvent) => {
    e.preventDefault();
    if (!addrTitle.trim() || !addrStreet.trim() || !user) return;

    setSavingAddress(true);
    const result = await dispatch(
      addUserAddress({
        title: addrTitle.trim(),
        recipientName: user.fullName,
        phone: user.phone,
        province: addrCity.trim(),
        city: addrCity.trim(),
        postalAddress: addrStreet.trim(),
        postalCode: addrPostal.trim() || '—',
        isDefault: user.addresses.length === 0,
      })
    );
    setSavingAddress(false);

    if (addUserAddress.fulfilled.match(result)) {
      setAddrTitle('');
      setAddrStreet('');
      setAddrPostal('');
      setShowAddressForm(false);
      dispatch(showToast({ message: 'نشانی جدید با موفقیت ذخیره شد.', tone: 'success' }));
    } else {
      dispatch(
        showToast({
          message: result.payload || 'ذخیره نشانی با خطا مواجه شد.',
          tone: 'error',
        })
      );
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    setDeletingAddressId(addressId);
    const result = await dispatch(deleteUserAddress(addressId));
    setDeletingAddressId(null);

    if (deleteUserAddress.fulfilled.match(result)) {
      dispatch(showToast({ message: 'نشانی از حساب کاربری شما حذف شد.', tone: 'info' }));
    } else {
      dispatch(
        showToast({
          message: result.payload || 'حذف نشانی با خطا مواجه شد.',
          tone: 'error',
        })
      );
    }
  };

  if (status === 'idle' || (status === 'loading' && !user)) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-10 text-center text-sm text-[#292D29]/70 dark:text-[#B4C2B7]">
        در حال بررسی نشست امن کاربری...
      </div>
    );
  }

  /* Unauthenticated View: Cookie-based Login & Registration */
  if (!user) {
    return (
      <div className="max-w-md mx-auto rounded-3xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-6 sm:p-8 space-y-6">
        {/* Segmented Auth Tabs */}
        <div
          role="tablist"
          aria-label="حساب کاربری"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F5F0E6] dark:bg-[#0F1B17]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={authTab === 'login'}
            onClick={() => {
              setAuthTab('login');
              setClientValidationError(null);
              dispatch(clearAuthError());
            }}
            className={`h-10 rounded-lg text-sm font-semibold transition-colors ${
              authTab === 'login'
                ? 'bg-white dark:bg-[#162621] text-[#193D32] dark:text-[#F5F0E6] shadow-xs'
                : 'text-[#292D29]/70 dark:text-[#B4C2B7]'
            }`}
          >
            ورود به حساب
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authTab === 'register'}
            onClick={() => {
              setAuthTab('register');
              setClientValidationError(null);
              dispatch(clearAuthError());
            }}
            className={`h-10 rounded-lg text-sm font-semibold transition-colors ${
              authTab === 'register'
                ? 'bg-white dark:bg-[#162621] text-[#193D32] dark:text-[#F5F0E6] shadow-xs'
                : 'text-[#292D29]/70 dark:text-[#B4C2B7]'
            }`}
          >
            ساخت حساب کاربری
          </button>
        </div>

        {(clientValidationError || error) && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#B9755C]/10 border border-[#B9755C]/30 text-xs font-medium text-[#B9755C] leading-6"
          >
            {clientValidationError || error}
          </div>
        )}

        {authTab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-medium">
                نشانی ایمیل
              </label>
              <input
                id="login-email"
                type="email"
                dir="ltr"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="demo@flora.ir"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-medium">
                رمز عبور
              </label>
              <input
                id="login-password"
                type="password"
                dir="ltr"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full h-11 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold hover:bg-[#122D25] transition-colors disabled:opacity-50"
            >
              {status === 'loading' ? 'در حال ورود...' : 'ورود امن به فلورا'}
            </button>

            <div className="pt-3 border-t border-[#E8E2D7] dark:border-[#243A32] text-xs text-[#292D29]/70 dark:text-[#B4C2B7] space-y-2">
              <p>حساب نمونه جهت بررسی سریع امکانات پنل کاربری:</p>
              <div className="flex items-center justify-between gap-2">
                <span dir="ltr" className="font-mono text-[11px]">
                  demo@flora.ir / Flora1234
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLoginEmail('demo@flora.ir');
                    setLoginPassword('Flora1234');
                  }}
                  className="text-[#193D32] dark:text-[#BD8D55] font-semibold hover:underline"
                >
                  تکمیل خودکار
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-xs font-medium">
                نام و نام خانوادگی
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="مثلاً مهسا رضایی"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-xs font-medium">
                نشانی ایمیل
              </label>
              <input
                id="reg-email"
                type="email"
                dir="ltr"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-phone" className="block text-xs font-medium">
                شماره موبایل
              </label>
              <input
                id="reg-phone"
                type="tel"
                dir="ltr"
                required
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-password" className="block text-xs font-medium">
                رمز عبور (حداقل ۶ کاراکتر)
              </label>
              <input
                id="reg-password"
                type="password"
                dir="ltr"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-11 px-3.5 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
              />
            </div>

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full h-11 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-sm font-semibold hover:bg-[#122D25] transition-colors disabled:opacity-50"
            >
              {status === 'loading' ? 'در حال ایجاد حساب...' : 'ثبت‌نام و ورود'}
            </button>
          </form>
        )}
      </div>
    );
  }

  /* Authenticated Account Dashboard */
  const addresses = user.addresses ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <aside className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] p-6 space-y-6">
        <div className="flex items-center gap-3.5 pb-4 border-b border-[#E8E2D7] dark:border-[#243A32]">
          <div className="w-12 h-12 rounded-full bg-[#193D32] text-[#BD8D55] flex items-center justify-center shrink-0">
            <UserIcon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#193D32] dark:text-[#F5F0E6] truncate">
              {user.fullName}
            </h2>
            <p className="text-xs text-[#292D29]/65 dark:text-[#B4C2B7] truncate" dir="ltr">
              {user.email}
            </p>
          </div>
        </div>

        <nav aria-label="بخش‌های حساب کاربری" className="space-y-1.5">
          {[
            { id: 'profile' as const, label: 'اطلاعات کاربری', icon: UserIcon },
            { id: 'orders' as const, label: 'تاریخچه سفارش‌ها', icon: Package },
            { id: 'addresses' as const, label: 'نشانی‌های ذخیره‌شده', icon: MapPin },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full h-11 px-3.5 rounded-xl text-sm font-medium flex items-center gap-2.5 transition-colors ${
                  active
                    ? 'bg-[#193D32] text-[#F5F0E6]'
                    : 'hover:bg-[#F5F0E6] dark:hover:bg-[#1F352E] text-[#292D29] dark:text-[#D9E2DA]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full h-11 px-3.5 rounded-xl text-sm font-medium flex items-center gap-2.5 text-[#B9755C] hover:bg-[#B9755C]/10 transition-colors mt-2"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>خروج از حساب کاربری</span>
          </button>
        </nav>
      </aside>

      <div className="lg:col-span-8 space-y-6">
        {activeSection === 'profile' && (
          <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-6">
            <h2 className="text-xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
              مشخصات حساب کاربری
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div className="p-4 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] space-y-1">
                <p className="text-xs text-[#292D29]/60 dark:text-[#B4C2B7]">نام و نام خانوادگی</p>
                <p className="font-semibold">{user.fullName}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] space-y-1">
                <p className="text-xs text-[#292D29]/60 dark:text-[#B4C2B7]">ایمیل</p>
                <p className="font-semibold" dir="ltr">
                  {user.email}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] space-y-1">
                <p className="text-xs text-[#292D29]/60 dark:text-[#B4C2B7]">شماره تماس</p>
                <p className="font-semibold tabular-nums-fa" dir="ltr">
                  {toPersianDigits(user.phone)}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] space-y-1">
                <p className="text-xs text-[#292D29]/60 dark:text-[#B4C2B7]">تاریخ عضویت</p>
                <p className="font-semibold">{formatPersianDate(user.joinedAt)}</p>
              </div>
            </div>
          </section>
        )}

        {activeSection === 'orders' && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
              سفارش‌های من
            </h2>
            {ordersLoading ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm">
                در حال بارگذاری سفارش‌ها...
              </div>
            ) : orders.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-[#292D29]/70 dark:text-[#B4C2B7]">
                هنوز سفارشی در حساب شما ثبت نشده است.
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="p-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E2D7] dark:border-[#243A32] pb-3.5">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-[#193D32] dark:text-[#F5F0E6]">
                        سفارش <span dir="ltr">{order.orderNumber}</span>
                      </p>
                      <p className="text-xs text-[#292D29]/65 dark:text-[#B4C2B7]">
                        {formatPersianDate(order.createdAt)} · {order.statusLabel}
                      </p>
                    </div>
                    <p className="text-base font-bold text-[#193D32] dark:text-[#BD8D55] tabular-nums-fa">
                      {formatToman(order.total)}
                    </p>
                  </div>

                  <ul className="space-y-2 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.productId}`}
                        className="flex items-center justify-between gap-2 tabular-nums-fa"
                      >
                        <span>
                          {item.name} × {toPersianDigits(item.quantity)}
                        </span>
                        <span className="text-[#292D29]/75 dark:text-[#B4C2B7]">
                          {formatToman(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))
            )}
          </section>
        )}

        {activeSection === 'addresses' && (
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-[#193D32] dark:text-[#F5F0E6]">
                نشانی‌های ذخیره‌شده
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressForm(!showAddressForm)}
                className="h-10 px-4 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>افزودن نشانی</span>
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleAddAddress}
                className="p-6 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="addr-title" className="block text-xs font-medium">
                      عنوان نشانی
                    </label>
                    <input
                      id="addr-title"
                      type="text"
                      required
                      value={addrTitle}
                      onChange={(e) => setAddrTitle(e.target.value)}
                      placeholder="مثلاً منزل نیاوران"
                      className="w-full h-10 px-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="addr-city" className="block text-xs font-medium">
                      شهر
                    </label>
                    <input
                      id="addr-city"
                      type="text"
                      required
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="addr-street" className="block text-xs font-medium">
                    نشانی کامل
                  </label>
                  <input
                    id="addr-street"
                    type="text"
                    required
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="خیابان، کوچه، پلاک و واحد"
                    className="w-full h-10 px-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="addr-postal" className="block text-xs font-medium">
                    کد پستی
                  </label>
                  <input
                    id="addr-postal"
                    type="text"
                    dir="ltr"
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F5F0E6]/60 dark:bg-[#0F1B17] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-left"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingAddress}
                  className="h-10 px-5 rounded-xl bg-[#193D32] dark:bg-[#BD8D55] text-[#F5F0E6] dark:text-[#0F1B17] text-xs font-semibold disabled:opacity-50"
                >
                  {savingAddress ? 'در حال ذخیره...' : 'ذخیره نشانی'}
                </button>
              </form>
            )}

            {addresses.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] text-sm text-[#292D29]/70 dark:text-[#B4C2B7]">
                هنوز نشانی ثبت‌شده‌ای ندارید.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="p-5 rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[#193D32] dark:text-[#F5F0E6]">
                          {addr.title}
                        </h3>
                        {addr.isDefault && (
                          <span className="text-xs font-medium text-[#BD8D55]">پیش‌فرض</span>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={deletingAddressId === addr.id}
                        onClick={() => handleDeleteAddress(addr.id)}
                        aria-label={`حذف نشانی ${addr.title}`}
                        className="p-1.5 rounded-lg text-[#B9755C] hover:bg-[#B9755C]/10 transition-colors disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="text-sm leading-6 text-[#292D29]/80 dark:text-[#D9E2DA]">
                      {addr.province}، {addr.city}، {addr.postalAddress}
                    </p>
                    <p className="text-xs text-[#292D29]/60 dark:text-[#B4C2B7] tabular-nums-fa">
                      کد پستی: {toPersianDigits(addr.postalCode)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
