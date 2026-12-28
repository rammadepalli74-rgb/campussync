import { Calendar, Check, Clock, MapPin, UserCheck, Users } from 'lucide-react';
import { CampusEvent } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface EventDetailModalProps {
  event: CampusEvent | null;
  isRegistered: boolean;
  onClose: () => void;
  onToggleRsvp: (event: CampusEvent) => void;
}

export function EventDetailModal({
  event,
  isRegistered,
  onClose,
  onToggleRsvp,
}: EventDetailModalProps) {
  if (!event) return null;

  const filledCount = event.registeredCount;
  const seatsLeft = Math.max(0, event.capacity - filledCount);

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title={event.title}
      subtitle={`Hosted by ${event.clubName}`}
    >
      <div className="space-y-6">
        <div
          className={`rounded-2xl bg-gradient-to-r ${event.accentGradient} p-5 text-white flex flex-wrap items-center justify-between gap-4`}
        >
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-semibold">
              {event.category}
            </span>
            <p className="text-lg font-bold flex items-center gap-2">
              <Calendar className="h-4.5 w-4.5" />
              {event.displayDate}
            </p>
          </div>
          <div className="bg-white/15 border border-white/25 rounded-xl px-4 py-2 text-right">
            <p className="text-xs text-blue-100">Seats Available</p>
            <p className="text-xl font-extrabold">
              {seatsLeft} / {event.capacity}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] flex items-start gap-3">
            <Clock className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Time</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{event.time}</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] flex items-start gap-3">
            <MapPin className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Venue</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{event.venue}</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] flex items-start gap-3 sm:col-span-2">
            <UserCheck className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Host / Speaker</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{event.speakerOrHost}</p>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#64748B] mb-2">
            Event Overview
          </h3>
          <p className="text-sm text-[#0F172A] leading-relaxed">{event.description}</p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
            Schedule & Agenda
          </h3>
          <ol className="space-y-2.5">
            {event.fullAgenda.map((line, index) => (
              <li
                key={line}
                className="flex items-start gap-3 p-3 rounded-xl bg-[#F4F6FA] border border-[#E6EEF8] text-sm text-[#0F172A]"
              >
                <span className="h-6 w-6 rounded-full bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {index + 1}
                </span>
                <span className="leading-snug">{line}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-wrap gap-2">
          {event.eventGroup && (
            <Badge tone={event.isNonCgpa ? 'neutral' : 'primary'}>
              {event.isNonCgpa
                ? `${event.eventGroup === 'group_3' ? 'Group 3' : 'Group 2'} · Non-CGPA (0 Credits)`
                : `Hackathon · ${event.credits ?? 0} Credits (Max 10 cr cap)`}
            </Badge>
          )}
          {event.tags.map((tag) => (
            <Badge key={tag} tone="navy">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm text-[#64748B]">
            <Users className="h-4 w-4 text-[#1D4ED8]" />
            {filledCount} students registered so far
          </span>
          <div className="flex items-center gap-2.5">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              variant={isRegistered ? 'secondary' : 'primary'}
              onClick={() => onToggleRsvp(event)}
              disabled={seatsLeft === 0 && !isRegistered}
            >
              {isRegistered ? (
                <>
                  <Check className="h-4 w-4" />
                  Registered (Cancel)
                </>
              ) : seatsLeft === 0 ? (
                'Event Full'
              ) : (
                'Confirm RSVP'
              )}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
