interface SeriesPoint {
  label: string;
  primary: number;
  secondary?: number;
}

interface AnalyticsBarChartProps {
  title: string;
  subtitle: string;
  primaryLabel: string;
  secondaryLabel?: string;
  data: SeriesPoint[];
  primaryColorClass?: string;
  secondaryColorClass?: string;
}

export function AnalyticsBarChart({
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  data,
  primaryColorClass = 'bg-[#1D4ED8]',
  secondaryColorClass = 'bg-[#0D9488]',
}: AnalyticsBarChartProps) {
  const maxValue = Math.max(
    1,
    ...data.map((d) => Math.max(d.primary, d.secondary ?? 0))
  );

  return (
    <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">{title}</h3>
          <p className="text-xs text-[#64748B] mt-0.5">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${primaryColorClass}`} />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-sm ${secondaryColorClass}`} />
              {secondaryLabel}
            </span>
          )}
        </div>
      </div>

      {data.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-12 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-sm text-[#64748B]">
          No analytics data recorded yet.
        </div>
      ) : (
        <div className="table-scroll pb-1">
          <div className="min-w-[260px]">
          <div className="relative h-52 flex items-end justify-between gap-3 px-2 pt-6 border-b border-[#E2E8F0]">
            {[0.25, 0.5, 0.75, 1].map((frac) => (
              <div
                key={frac}
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#E2E8F0]/80"
                style={{ bottom: `${frac * 100}%` }}
              >
                <span className="absolute -top-2.5 left-0 bg-white pr-1 text-[10px] font-medium text-slate-400 tabular-nums">
                  {Math.round(maxValue * frac)}
                </span>
              </div>
            ))}

            {data.map((point) => {
              const pH = Math.max(4, Math.round((point.primary / maxValue) * 100));
              const sH =
                point.secondary !== undefined
                  ? Math.max(4, Math.round((point.secondary / maxValue) * 100))
                  : 0;

              return (
                <div
                  key={point.label}
                  className="relative z-10 flex-1 h-full flex items-end justify-center gap-1.5 group"
                >
                  <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#0F1F3D] px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg">
                    {point.label}: {point.primary}
                    {point.secondary !== undefined ? ` / ${point.secondary}` : ''}
                  </div>
                  <div
                    className={`w-full max-w-[18px] rounded-t-md transition-all duration-300 ${primaryColorClass}`}
                    style={{ height: `${pH}%` }}
                  />
                  {point.secondary !== undefined && (
                    <div
                      className={`w-full max-w-[18px] rounded-t-md transition-all duration-300 ${secondaryColorClass}`}
                      style={{ height: `${sH}%` }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 px-2 pt-2.5">
            {data.map((point) => (
              <div key={point.label} className="flex-1 text-center text-xs font-semibold text-[#475569]">
                {point.label}
              </div>
            ))}
          </div>
        </div>
      </div>
      )}
    </section>
  );
}
