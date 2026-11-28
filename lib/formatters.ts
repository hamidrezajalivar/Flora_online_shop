const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatNumberFa(value: number): string {
  const formatted = Math.round(value).toLocaleString('en-US');
  return toPersianDigits(formatted);
}

export function formatToman(amount: number): string {
  return `${formatNumberFa(amount)} تومان`;
}

export function calculateDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price || originalPrice <= 0) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function formatPersianDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
      return toPersianDigits(isoDate);
    }
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return toPersianDigits(isoDate);
  }
}

export function getStockLabel(status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'): string {
  switch (status) {
    case 'IN_STOCK':
      return 'موجود در گلخانه';
    case 'LOW_STOCK':
      return 'موجودی محدود';
    case 'OUT_OF_STOCK':
      return 'ناموجود';
  }
}
