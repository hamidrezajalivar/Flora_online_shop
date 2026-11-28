import { NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, getSessionCookieOptions } from '@/lib/authCookie';

export async function POST() {
  const response = NextResponse.json({ success: true }, { status: 200 });
  response.cookies.set(AUTH_COOKIE_NAME, '', getSessionCookieOptions(0));
  return response;
}
