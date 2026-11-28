import { NextResponse } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  createSessionToken,
  findUserByEmail,
  getSessionCookieOptions,
  registerNewUser,
} from '@/lib/authCookie';
import { isSpringBootConfigured, springBootFetch } from '@/lib/springBootProxy';
import type { User } from '@/types/flora';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      fullName?: string;
      email?: string;
      phone?: string;
      password?: string;
    };

    const fullName = body.fullName?.trim() || '';
    const email = body.email?.trim().toLowerCase() || '';
    const phone = body.phone?.trim() || '';
    const password = body.password || '';

    if (fullName.length < 3) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'نام و نام خانوادگی باید حداقل ۳ کاراکتر باشد.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'نشانی ایمیل واردشده معتبر نیست.' },
        { status: 400 }
      );
    }

    if (!/^09\d{9}$/.test(phone)) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' },
        { status: 400 }
      );
    }

    if (isSpringBootConfigured()) {
      try {
        const springResponse = await springBootFetch<{ user: User; token?: string; accessToken?: string }>(
          '/auth/register',
          {
            method: 'POST',
            body: JSON.stringify({ fullName, email, phone, password }),
          }
        );
        const backendToken = springResponse.accessToken || springResponse.token;
        const sessionCookie = createSessionToken(springResponse.user, backendToken);
        const response = NextResponse.json({ user: springResponse.user }, { status: 201 });
        response.cookies.set(AUTH_COOKIE_NAME, sessionCookie, getSessionCookieOptions());
        return response;
      } catch (err) {
        const status = (err as Error & { status?: number }).status || 400;
        return NextResponse.json(
          {
            code: 'REGISTRATION_ERROR',
            message: err instanceof Error ? err.message : 'ثبت‌نام با خطا مواجه شد.',
          },
          { status }
        );
      }
    }

    if (findUserByEmail(email)) {
      return NextResponse.json(
        { code: 'EMAIL_EXISTS', message: 'حساب کاربری با این ایمیل قبلاً ثبت شده است.' },
        { status: 409 }
      );
    }

    const user = registerNewUser({ fullName, email, phone, password });
    const token = createSessionToken(user);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(AUTH_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { code: 'BAD_REQUEST', message: 'درخواست نامعتبر است.' },
      { status: 400 }
    );
  }
}
