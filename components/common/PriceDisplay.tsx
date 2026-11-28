import { formatToman } from '@/lib/formatters';

interface PriceDisplayProps {
  price: number;
  originalPrice?: number;
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export default function PriceDisplay({
  price,
  originalPrice,
  size = 'md',
  inverted = false,
}: PriceDisplayProps) {
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
  }[size];

  const hasDiscount = typeof originalPrice === 'number' && originalPrice > price;

  return (
    <div className="flex flex-wrap items-baseline gap-2 tabular-nums-fa">
      <span
        className={`font-semibold ${sizeClasses} ${
          inverted ? 'text-[#F5F0E6]' : 'text-[#193D32] dark:text-[#91A995]'
        }`}
      >
        {formatToman(price)}
      </span>
      {hasDiscount && (
        <span
          className={`text-xs line-through ${
            inverted ? 'text-[#91A995]/80' : 'text-[#292D29]/50 dark:text-[#B4C2B7]/60'
          }`}
        >
          {formatToman(originalPrice)}
        </span>
      )}
    </div>
  );
}
