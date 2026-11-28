import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { addProductReview } from '@/services/server/catalog.repository';

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = (await request.json()) as {
      authorName?: string;
      rating?: number;
      comment?: string;
    };

    const authorName = body.authorName?.trim() || '';
    const comment = body.comment?.trim() || '';
    const rating = Number(body.rating ?? 5);

    if (authorName.length < 2 || comment.length < 5) {
      return NextResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: 'لطفاً نام (حداقل ۲ کاراکتر) و متن دیدگاه (حداقل ۵ کاراکتر) را وارد کنید.',
        },
        { status: 400 }
      );
    }

    const review = await addProductReview(slug, { authorName, rating, comment });
    if (!review) {
      return NextResponse.json(
        { code: 'PRODUCT_NOT_FOUND', message: 'محصول مورد نظر یافت نشد.' },
        { status: 404 }
      );
    }

    revalidatePath(`/products/${slug}`);
    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json(
      { code: 'BAD_REQUEST', message: 'ثبت دیدگاه نامعتبر است.' },
      { status: 400 }
    );
  }
}
