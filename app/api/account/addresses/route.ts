import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  addAddressForUser,
  AUTH_COOKIE_NAME,
  getAddressesForUser,
  removeAddressForUser,
  verifySessionToken,
} from '@/lib/authCookie';
import { isSpringBootConfigured, springBootFetch } from '@/lib/springBootProxy';
import type { Address } from '@/types/flora';

export async function GET() {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);

  if (!session) {
    return NextResponse.json(
      { code: 'UNAUTHORIZED', message: 'برای مشاهده نشانی‌ها ابتدا وارد حساب کاربری شوید.' },
      { status: 401 }
    );
  }

  if (isSpringBootConfigured() && session.backendToken) {
    try {
      const addresses = await springBootFetch<Address[]>('/account/addresses', {
        bearerToken: session.backendToken,
      });
      return NextResponse.json({ addresses }, { status: 200 });
    } catch {
      // Fall through to local registry
    }
  }

  return NextResponse.json({ addresses: getAddressesForUser(session.userId) }, { status: 200 });
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);

  if (!session) {
    return NextResponse.json(
      { code: 'UNAUTHORIZED', message: 'برای افزودن نشانی ابتدا وارد حساب کاربری شوید.' },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      recipientName?: string;
      phone?: string;
      province?: string;
      city?: string;
      postalAddress?: string;
      postalCode?: string;
      isDefault?: boolean;
    };

    if (!body.title?.trim() || !body.city?.trim() || !body.postalAddress?.trim()) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'لطفاً عنوان، شهر و نشانی کامل را وارد کنید.' },
        { status: 400 }
      );
    }

    const addressPayload = {
      title: body.title.trim(),
      recipientName: body.recipientName?.trim() || session.fullName,
      phone: body.phone?.trim() || session.phone,
      province: body.province?.trim() || body.city.trim(),
      city: body.city.trim(),
      postalAddress: body.postalAddress.trim(),
      postalCode: body.postalCode?.trim() || '—',
      isDefault: Boolean(body.isDefault),
    };

    if (isSpringBootConfigured() && session.backendToken) {
      try {
        const created = await springBootFetch<Address>('/account/addresses', {
          method: 'POST',
          bearerToken: session.backendToken,
          body: JSON.stringify(addressPayload),
        });
        return NextResponse.json({ address: created }, { status: 201 });
      } catch {
        // Fall through
      }
    }

    const address = addAddressForUser(session.userId, addressPayload);
    if (!address) {
      return NextResponse.json(
        { code: 'USER_NOT_FOUND', message: 'حساب کاربری یافت نشد.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { address, addresses: getAddressesForUser(session.userId) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { code: 'BAD_REQUEST', message: 'اطلاعات نشانی نامعتبر است.' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);

  if (!session) {
    return NextResponse.json(
      { code: 'UNAUTHORIZED', message: 'لطفاً وارد حساب کاربری شوید.' },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json(
      { code: 'VALIDATION_ERROR', message: 'شناسه نشانی مشخص نشده است.' },
      { status: 400 }
    );
  }

  if (isSpringBootConfigured() && session.backendToken) {
    try {
      await springBootFetch(`/account/addresses/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        bearerToken: session.backendToken,
      });
      return NextResponse.json({ success: true }, { status: 200 });
    } catch {
      // Fall through
    }
  }

  removeAddressForUser(session.userId, id);
  return NextResponse.json(
    { success: true, addresses: getAddressesForUser(session.userId) },
    { status: 200 }
  );
}
