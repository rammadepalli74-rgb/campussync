import { Calendar, Check, MapPin, Users, ArrowRight } from 'lucide-react';
import { Club } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface ClubCardProps {
  club: Club;
  isJoined: boolean;
  onViewDetails: (club: Club) => void;
  onToggleJoin: (club: Club) => void;
}

export function ClubCard({ club, isJoined, onViewDetails, onToggleJoin }: ClubCardProps) {
  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-[#E2E8F0] card-shadow hover:card-shadow-hover hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
      {/* Accent banner */}
      <div className={`relative h-24 bg-gradient-to-r ${club.accentGradient} p-5 flex items-end justify-between`}>
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-white/95 text-[#1D4ED8] font-display font-extrabold text-sm flex items-center justify-center shadow-sm">
            {club.shortName}
          </div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-50">
            Est. {club.foundedYear}
          </span>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm ${
            club.openForRecruitment
              ? 'bg-emerald-500/20 text-white border border-white/30'
              : 'bg-slate-900/25 text-blue-50 border border-white/20'
          }`}
        >
          {club.openForRecruitment ? 'Recruiting' : 'Closed'}
        </span>
      </div>

      {/* Body */}
      <div className="flex-1 p-5 flex flex-col">
        <div className="mb-2.5">
          <Badge tone="primary">{club.category}</Badge>
        </div>

        <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors leading-snug">
          {club.name}
        </h3>
        <p className="mt-2 text-sm text-[#64748B] leading-relaxed flex-1">{club.tagline}</p>

        <div className="mt-4 pt-4 border-t border-[#F1F5F9] space-y-2 text-xs text-[#64748B]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
              <Users className="h-3.5 w-3.5 text-[#1D4ED8]" />
              {club.membersCount + (isJoined ? 1 : 0)} Members
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#1D4ED8]" />
              {club.upcomingEventsCount} Upcoming
            </span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0" />
            <span className="truncate">{club.venue}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
          <Button variant="outline" size="sm" onClick={() => onViewDetails(club)}>
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={isJoined ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => onToggleJoin(club)}
            disabled={!club.openForRecruitment && !isJoined}
          >
            {isJoined ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Joined
              </>
            ) : club.openForRecruitment ? (
              'Join Club'
            ) : (
              'Closed'
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
