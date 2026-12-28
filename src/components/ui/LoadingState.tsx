export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse" aria-label="Loading content" role="status">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 rounded-2xl bg-white border border-[#E2E8F0] p-5 space-y-3">
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="h-7 w-16 rounded bg-slate-200" />
            <div className="h-2.5 w-32 rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="h-10 w-full rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
