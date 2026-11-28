'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '@/types/flora';
import ProductCard from '@/components/product/ProductCard';

interface BestsellersSectionProps {
  products: Product[];
}

export default function BestsellersSection({ products }: BestsellersSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    // In RTL, scrolling forward (next) moves leftward (negative scrollLeft)
    const offset = direction === 'next' ? -340 : 340;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section
      aria-labelledby="bestsellers-heading"
      className="bg-[#193D32] text-[#F5F0E6] py-14 sm:py-18 border-y border-[#285A4B]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <p className="text-xs font-medium text-[#BD8D55] mb-1.5">
              کلکسیون منتخب مشتریان فلورا
            </p>
            <h2 id="bestsellers-heading" className="text-2xl sm:text-3xl font-bold text-[#F5F0E6]">
              پرفروش‌ترین‌های فصل
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTrack('prev')}
                aria-label="محصولات قبلی"
                className="w-10 h-10 rounded-xl border border-[#2C6252] bg-[#132E25] text-[#F5F0E6] flex items-center justify-center hover:border-[#BD8D55] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack('next')}
                aria-label="محصولات بعدی"
                className="w-10 h-10 rounded-xl border border-[#2C6252] bg-[#132E25] text-[#F5F0E6] flex items-center justify-center hover:border-[#BD8D55] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <Link
              href="/products?sortBy=popular"
              className="h-10 px-4 rounded-xl border border-[#BD8D55]/50 text-[#BD8D55] text-xs font-semibold inline-flex items-center hover:bg-[#BD8D55] hover:text-[#193D32] transition-colors whitespace-nowrap shrink-0"
            >
              همه پرفروش‌ها
            </Link>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-6 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="min-w-[270px] sm:min-w-[295px] lg:min-w-[300px] flex-1 snap-start"
            >
              <ProductCard product={product} surface="forest" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
