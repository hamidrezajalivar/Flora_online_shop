'use client';

import { useEffect } from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { clearToast } from '@/store/slices/uiSlice';

export default function ToastNotification() {
  const dispatch = useAppDispatch();
  const toast = useAppSelector((state) => state.ui.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      dispatch(clearToast());
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toast, dispatch]);

  if (!toast) return null;

  const toneStyle =
    toast.tone === 'error'
      ? 'bg-[#B9755C] text-white border-[#9B5C46]'
      : toast.tone === 'info'
        ? 'bg-[#292D29] text-[#F5F0E6] border-[#3C423C]'
        : 'bg-[#193D32] text-[#F5F0E6] border-[#285A4B]';

  const Icon =
    toast.tone === 'error'
      ? AlertCircle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 max-w-sm animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg text-sm font-medium ${toneStyle}`}
      >
        <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="leading-relaxed">{toast.message}</span>
        <button
          type="button"
          onClick={() => dispatch(clearToast())}
          aria-label="بستن اعلان"
          className="p-1 rounded-md hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
