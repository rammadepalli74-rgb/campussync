import { Calendar, Check, CheckCircle2, Mail, MapPin, User, Users } from 'lucide-react';
import { Club } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface ClubDetailModalProps {
  club: Club | null;
  isJoined: boolean;
  onClose: () => void;
  onToggleJoin: (club: Club) => void;
}

export function ClubDetailModal({ club, isJoined, onClose, onToggleJoin }: ClubDetailModalProps) {
  if (!club) return null;

  return (
    <Modal
      isOpen={Boolean(club)}
      onClose={onClose}
      title={club.name}
      subtitle={`${club.category} · Founded ${club.foundedYear}`}
    >
      <div className="space-y-6">
        {/* Highlight strip */}
        <div className={`rounded-2xl bg-gradient-to-r ${club.accentGradient} p-5 text-white flex flex-wrap items-center justify-between gap-4`}>
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-white text-[#1D4ED8] font-display font-extrabold text-lg flex items-center justify-center shadow-sm">
              {club.shortName}
            </div>
            <div>
              <p className="text-sm text-blue-100">Active Members</p>
              <p className="text-2xl font-extrabold">{club.membersCount + (isJoined ? 1 : 0)}</p>
            </div>
          </div>
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
              club.openForRecruitment
                ? 'bg-emerald-500/25 border border-white/30 text-white'
                : 'bg-slate-900/25 border border-white/20 text-blue-50'
            }`}
          >
            {club.openForRecruitment ? 'Open for New Members' : 'Recruitment Paused'}
          </span>
        </div>

        {/* Description */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#64748B] mb-2">
            About the Club
          </h3>
          <p className="text-sm text-[#0F172A] leading-relaxed">{club.description}</p>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] flex items-start gap-3">
            <Calendar className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Meeting Schedule</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{club.meetingSchedule}</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] flex items-start gap-3">
            <MapPin className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Primary Venue</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{club.venue}</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] flex items-start gap-3">
            <User className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Faculty Coordinator</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{club.coordinator}</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] flex items-start gap-3">
            <Users className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#64748B]">Student President</p>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">{club.president}</p>
            </div>
          </div>
        </div>

        {/* Highlights */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
            Club Highlights
          </h3>
          <ul className="space-y-2">
            {club.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                <CheckCircle2 className="h-4.5 w-4.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {club.tags.map((tag) => (
            <Badge key={tag} tone="neutral">
              #{tag}
            </Badge>
          ))}
        </div>

        {/* Footer action */}
        <div className="pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <a
            href={`mailto:${club.coordinatorEmail}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#1D4ED8] hover:underline"
          >
            <Mail className="h-4 w-4" />
            {club.coordinatorEmail}
          </a>
          <div className="flex items-center gap-2.5">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              variant={isJoined ? 'secondary' : 'primary'}
              onClick={() => onToggleJoin(club)}
              disabled={!club.openForRecruitment && !isJoined}
            >
              {isJoined ? (
                <>
                  <Check className="h-4 w-4" />
                  Joined (Leave)
                </>
              ) : club.openForRecruitment ? (
                'Request to Join'
              ) : (
                'Recruitment Closed'
              )}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
