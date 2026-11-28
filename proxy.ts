import { NextResponse, type NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME, verifySessionToken } from '@/lib/authCookie';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = verifySessionToken(sessionToken);

  // Redirect already-authenticated users from /login or /register to /account
  if ((pathname === '/login' || pathname === '/register') && session) {
    return NextResponse.redirect(new URL('/account', request.url));
  }

  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return response;
}

export const config = {
  matcher: ['/login', '/register', '/account/:path*', '/api/:path*'],
};
