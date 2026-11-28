'use client';

import { useState } from 'react';
import { Truck, X } from 'lucide-react';

export default function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-[#193D32] text-[#F5F0E6] text-xs border-b border-[#285A4B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
        <span className="w-6 hidden sm:block" aria-hidden="true" />
        <p className="flex items-center justify-center gap-2 font-medium tracking-wide truncate mx-auto">
          <Truck className="w-3.5 h-3.5 text-[#BD8D55] shrink-0" aria-hidden="true" />
          <span>ارسال سریع و مطمئن به سراسر ایران</span>
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="بستن نوار اطلاع‌رسانی"
          className="p-1 text-[#F5F0E6]/70 hover:text-[#F5F0E6] transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
