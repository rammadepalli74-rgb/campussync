import { Check, Clock, MapPin, Users, ArrowRight } from 'lucide-react';
import { CampusEvent } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface EventCardProps {
  event: CampusEvent;
  isRegistered: boolean;
  onViewDetails: (event: CampusEvent) => void;
  onToggleRsvp: (event: CampusEvent) => void;
}

export function EventCard({ event, isRegistered, onViewDetails, onToggleRsvp }: EventCardProps) {
  const filledCount = event.registeredCount;
  const fillPercent = Math.min(100, Math.round((filledCount / Math.max(1, event.capacity)) * 100));
  const seatsLeft = Math.max(0, event.capacity - filledCount);

  return (
    <article className="group flex flex-col bg-white rounded-2xl border border-[#E2E8F0] card-shadow hover:card-shadow-hover hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
      {/* Header strip */}
      <div className={`bg-gradient-to-r ${event.accentGradient} px-5 py-4 flex items-center justify-between gap-4`}>
        <div className="flex items-center gap-3">
          <div className="bg-white rounded-xl px-3 py-1.5 text-center shadow-sm min-w-[56px]">
            <span className="block text-[10px] font-bold tracking-wider text-[#1D4ED8]">
              {event.monthShort}
            </span>
            <span className="block text-xl font-extrabold leading-none text-[#0F172A] mt-0.5">
              {event.dayNumber}
            </span>
          </div>
          <div className="text-white">
            <p className="text-xs font-semibold text-blue-100">{event.category}</p>
            <p className="text-xs font-medium text-white/95 line-clamp-1">{event.clubName}</p>
          </div>
        </div>
        {isRegistered && (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/25 border border-white/30 text-[11px] font-semibold text-white shrink-0">
            Reserved
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 p-5 flex flex-col">
        <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#1D4ED8] transition-colors leading-snug">
          {event.title}
        </h3>
        <p className="mt-2 text-sm text-[#64748B] leading-relaxed flex-1 line-clamp-2">
          {event.description}
        </p>

        <div className="mt-4 space-y-2 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="mt-4 pt-3.5 border-t border-[#F1F5F9]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1 font-medium text-[#0F172A]">
              <Users className="h-3.5 w-3.5 text-[#1D4ED8]" />
              {filledCount} / {event.capacity} seats
            </span>
            <span className={`font-semibold ${seatsLeft <= 15 ? 'text-amber-700' : 'text-[#1D4ED8]'}`}>
              {seatsLeft === 0 ? 'Full' : `${seatsLeft} left`}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EFF6FF] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                fillPercent >= 90 ? 'bg-amber-500' : 'bg-[#1D4ED8]'
              }`}
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {event.eventGroup && (
            <Badge tone={event.isNonCgpa ? 'neutral' : 'primary'}>
              {event.isNonCgpa
                ? `${event.eventGroup === 'group_3' ? 'Group 3' : 'Group 2'} · Non-CGPA · 0 Credits`
                : `Hackathon · ${event.credits ?? 0} Credits`}
            </Badge>
          )}
          {event.subEvents && event.subEvents.length > 0 && (
            <Badge tone="teal">
              {event.subEvents.length} sub-event{event.subEvents.length === 1 ? '' : 's'}
            </Badge>
          )}
          {event.tags.slice(0, 1).map((tag) => (
            <Badge key={tag} tone="navy">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-5 grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5">
          <Button variant="outline" size="sm" onClick={() => onViewDetails(event)}>
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={isRegistered ? 'secondary' : 'primary'}
            size="sm"
            onClick={() => onToggleRsvp(event)}
            disabled={seatsLeft === 0 && !isRegistered}
          >
            {isRegistered ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Registered
              </>
            ) : seatsLeft === 0 ? (
              'Waitlist Full'
            ) : (
              'RSVP Now'
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
