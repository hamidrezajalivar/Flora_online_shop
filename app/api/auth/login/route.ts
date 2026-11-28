import { NextResponse } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  createSessionToken,
  findUserByEmail,
  getSessionCookieOptions,
  verifyPassword,
} from '@/lib/authCookie';
import { isSpringBootConfigured, springBootFetch } from '@/lib/springBootProxy';
import type { User } from '@/types/flora';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim().toLowerCase() || '';
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'لطفاً ایمیل و رمز عبور را وارد کنید.' },
        { status: 400 }
      );
    }

    // Proxy login to Java Spring Boot backend when configured and wrap its JWT in an HttpOnly cookie
    if (isSpringBootConfigured()) {
      try {
        const springResponse = await springBootFetch<{ user: User; token?: string; accessToken?: string }>(
          '/auth/login',
          {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          }
        );
        const backendToken = springResponse.accessToken || springResponse.token;
        const sessionCookie = createSessionToken(springResponse.user, backendToken);
        const response = NextResponse.json({ user: springResponse.user }, { status: 200 });
        response.cookies.set(AUTH_COOKIE_NAME, sessionCookie, getSessionCookieOptions());
        return response;
      } catch (err) {
        const status = (err as Error & { status?: number }).status || 401;
        return NextResponse.json(
          {
            code: 'INVALID_CREDENTIALS',
            message: err instanceof Error ? err.message : 'ایمیل یا رمز عبور نادرست است.',
          },
          { status }
        );
      }
    }

    const found = findUserByEmail(email);
    if (!found || !verifyPassword(password, found.passwordHash)) {
      return NextResponse.json(
        {
          code: 'INVALID_CREDENTIALS',
          message: 'ایمیل یا رمز عبور نادرست است.',
        },
        { status: 401 }
      );
    }

    const token = createSessionToken(found.user);
    const response = NextResponse.json({ user: found.user }, { status: 200 });
    response.cookies.set(AUTH_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { code: 'BAD_REQUEST', message: 'درخواست نامعتبر است.' },
      { status: 400 }
    );
  }
}
