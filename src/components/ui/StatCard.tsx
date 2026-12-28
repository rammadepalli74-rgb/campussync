import { ReactNode } from 'react';
import { Badge, BadgeTone } from './Badge';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: ReactNode;
  iconBg?: string;
  badgeText?: string;
  badgeTone?: BadgeTone;
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  iconBg = 'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]',
  badgeText,
  badgeTone = 'neutral',
}: StatCardProps) {
  return (
    <article className="bg-white rounded-2xl border border-[#E2E8F0] p-5 card-shadow hover:card-shadow-hover transition-all duration-150">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] truncate">
            {label}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tabular-nums tracking-tight">
            {value}
          </p>
        </div>
        <div
          className={`h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 ${iconBg}`}
        >
          {icon}
        </div>
      </div>
      {(subtext || badgeText) && (
        <div className="mt-3.5 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-xs">
          <span className="text-[#64748B] truncate">{subtext || ''}</span>
          {badgeText && <Badge tone={badgeTone}>{badgeText}</Badge>}
        </div>
      )}
    </article>
  );
}
