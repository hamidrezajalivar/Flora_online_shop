export default function GlobalLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری صفحه"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse"
    >
      <div className="h-72 sm:h-96 rounded-3xl bg-[#E8E2D7]/70 dark:bg-[#162621]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="rounded-2xl bg-white dark:bg-[#162621] border border-[#E8E2D7] dark:border-[#243A32] overflow-hidden"
          >
            <div className="aspect-[4/3] bg-[#E8E2D7]/70 dark:bg-[#1E332C]" />
            <div className="p-5 space-y-3">
              <div className="h-3 w-1/3 rounded bg-[#E8E2D7] dark:bg-[#243A32]" />
              <div className="h-5 w-4/5 rounded bg-[#E8E2D7] dark:bg-[#243A32]" />
              <div className="h-9 w-full rounded bg-[#E8E2D7] dark:bg-[#243A32]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
