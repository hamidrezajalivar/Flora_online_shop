import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import {
  addOrderForUser,
  AUTH_COOKIE_NAME,
  getOrdersForUser,
  verifySessionToken,
} from '@/lib/authCookie';
import { calculateCartTotals } from '@/lib/catalog';
import { isSpringBootConfigured, springBootFetch } from '@/lib/springBootProxy';
import type { CartItem, Order } from '@/types/flora';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const session = verifySessionToken(token);

  if (!session) {
    return NextResponse.json(
      { code: 'UNAUTHORIZED', message: 'برای مشاهده سفارش‌ها ابتدا وارد حساب کاربری شوید.' },
      { status: 401 }
    );
  }

  if (isSpringBootConfigured() && session.backendToken) {
    try {
      const upstream = await springBootFetch<{ orders?: Order[] } | Order[]>('/orders/me', {
        method: 'GET',
        bearerToken: session.backendToken,
      });
      const orders = Array.isArray(upstream) ? upstream : upstream.orders ?? [];
      return NextResponse.json({ orders }, { status: 200 });
    } catch (error) {
      const status = (error as { status?: number }).status || 502;
      const message = error instanceof Error ? error.message : 'دریافت سفارش‌ها با خطا مواجه شد.';
      return NextResponse.json({ code: 'UPSTREAM_ERROR', message }, { status });
    }
  }

  const orders = getOrdersForUser(session.userId);
  return NextResponse.json({ orders }, { status: 200 });
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    const session = verifySessionToken(token);

    const body = (await request.json()) as {
      items?: CartItem[];
      couponCode?: string;
      shippingAddress?: {
        title?: string;
        recipientName?: string;
        phone?: string;
        province?: string;
        city?: string;
        postalAddress?: string;
        postalCode?: string;
      };
      deliverySlot?: string;
      paymentMethod?: 'ONLINE_GATEWAY' | 'CASH_ON_DELIVERY';
      giftNote?: string;
    };

    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { code: 'EMPTY_CART', message: 'سبد خرید شما خالی است.' },
        { status: 400 }
      );
    }

    const addr = body.shippingAddress;
    if (
      !addr?.recipientName?.trim() ||
      !addr?.phone?.trim() ||
      !addr?.city?.trim() ||
      !addr?.postalAddress?.trim()
    ) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'لطفاً تمام مشخصات گیرنده و نشانی ارسال را کامل وارد کنید.' },
        { status: 400 }
      );
    }

    if (isSpringBootConfigured()) {
      try {
        const upstream = await springBootFetch<{ order: Order }>('/orders', {
          method: 'POST',
          bearerToken: session?.backendToken,
          body: JSON.stringify(body),
        });
        return NextResponse.json({ order: upstream.order }, { status: 201 });
      } catch (error) {
        const status = (error as { status?: number }).status || 502;
        const message = error instanceof Error ? error.message : 'ثبت سفارش با خطا مواجه شد.';
        return NextResponse.json({ code: 'UPSTREAM_ERROR', message }, { status });
      }
    }

    const totals = calculateCartTotals(body.items, body.couponCode);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: `FLR-1405-${randomSuffix}`,
      createdAt: new Date().toISOString(),
      status: 'PROCESSING',
      statusLabel: 'ثبت‌شده و در انتظار تایید گلخانه',
      items: body.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        image: item.image,
        quantity: item.quantity,
        unitPrice: item.price,
      })),
      subtotal: totals.subtotal,
      discountAmount: totals.couponDiscount,
      shippingCost: totals.shippingCost,
      total: totals.total,
      shippingAddress: {
        title: addr.title?.trim() || 'نشانی تحویل',
        recipientName: addr.recipientName.trim(),
        phone: addr.phone.trim(),
        province: addr.province?.trim() || 'تهران',
        city: addr.city.trim(),
        postalAddress: addr.postalAddress.trim(),
        postalCode: addr.postalCode?.trim() || '—',
      },
      deliverySlot: body.deliverySlot || 'صبح (۹ تا ۱۳)',
      paymentMethod: body.paymentMethod || 'ONLINE_GATEWAY',
      giftNote: body.giftNote?.trim() || undefined,
    };

    if (session) {
      addOrderForUser(session.userId, order);
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { code: 'BAD_REQUEST', message: 'ثبت سفارش با خطا مواجه شد.' },
      { status: 400 }
    );
  }
}
