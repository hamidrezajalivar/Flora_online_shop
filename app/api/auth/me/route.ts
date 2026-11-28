import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  AUTH_COOKIE_NAME,
  findUserById,
  verifySessionToken,
} from '@/lib/authCookie';
import { isSpringBootConfigured, springBootFetch } from '@/lib/springBootProxy';
import type { User } from '@/types/flora';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    return NextResponse.json(
      { user: null, authenticated: false },
      { status: 200 }
    );
  }

  if (isSpringBootConfigured() && session.backendToken) {
    try {
      const springUser = await springBootFetch<User>('/auth/me', {
        bearerToken: session.backendToken,
      });
      return NextResponse.json({ user: springUser, authenticated: true }, { status: 200 });
    } catch {
      return NextResponse.json({ user: null, authenticated: false }, { status: 200 });
    }
  }

  const storedUser = findUserById(session.userId);
  const user: User = storedUser ?? {
    id: session.userId,
    fullName: session.fullName,
    email: session.email,
    phone: session.phone,
    role: session.role,
    joinedAt: new Date().toISOString(),
    addresses: [],
  };

  return NextResponse.json({ user, authenticated: true }, { status: 200 });
}
