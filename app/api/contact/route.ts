import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      phone?: string;
      subject?: string;
      message?: string;
    };

    if (!body.name?.trim() || !body.message?.trim() || !body.phone?.trim()) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', message: 'لطفاً نام، شماره تماس و متن پیام را وارد کنید.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        referenceCode: `MSG-${Math.floor(10000 + Math.random() * 90000)}`,
        message: 'پیام شما با موفقیت ثبت شد. کارشناسان فلورا در اسرع وقت با شما تماس می‌گیرند.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { code: 'BAD_REQUEST', message: 'ارسال پیام نامعتبر است.' },
      { status: 400 }
    );
  }
}
