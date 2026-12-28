import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Compass,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Users,
  Clock,
  MapPin,
} from 'lucide-react';
import { CampusEvent, Club } from '../types';
import {
  HERO_STATS,
  ROLE_SHOWCASE,
  UNIVERSITY_NAME,
  WORKFLOW_STEPS,
} from '../services/mockData';
import { useApp } from '../services/AppContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ClubCard } from '../components/clubs/ClubCard';
import { ClubDetailModal } from '../components/clubs/ClubDetailModal';
import { EventCard } from '../components/events/EventCard';
import { EventDetailModal } from '../components/events/EventDetailModal';
import { EventRegistrationModal } from '../components/events/EventRegistrationModal';

export function HomePage() {
  const {
    joinedClubIds,
    toggleJoinClub,
    registeredEventIds,
    cancelEventRegistration,
    approvedClubs,
    approvedEvents,
    user,
  } = useApp();
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CampusEvent | null>(null);
  const [registeringEvent, setRegisteringEvent] = useState<CampusEvent | null>(null);

  const handleEventAction = (event: CampusEvent) => {
    if (registeredEventIds.includes(event.id)) {
      cancelEventRegistration(event.id, event.title);
    } else {
      setRegisteringEvent(event);
    }
  };

  const featuredClubs = approvedClubs.slice(0, 4);
  const upcomingEvents = approvedEvents.slice(0, 3);
  const spotlightEvent = approvedEvents[0];

  const getRoleIcon = (role: string) => {
    if (role === 'admin') return <ShieldCheck className="h-6 w-6 text-[#1D4ED8]" />;
    if (role === 'coordinator') return <CalendarDays className="h-6 w-6 text-[#1D4ED8]" />;
    return <GraduationCap className="h-6 w-6 text-[#1D4ED8]" />;
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F0F6FD] to-[#F4F6FA] border-b border-[#E2E8F0]">
        <div className="pointer-events-none absolute inset-0 campus-grid-bg opacity-75" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-[#1D4ED8]/8 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] border border-[#DBEAFE] text-xs font-semibold text-[#1D4ED8]">
                <Sparkles className="h-3.5 w-3.5" />
                {UNIVERSITY_NAME} · Official Student Life Portal
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#0F172A] leading-[1.08]">
                Coordinate Campus Clubs &{' '}
                <span className="text-[#1D4ED8]">Events Effortlessly</span>
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl">
                One modern university hub connecting students, club coordinators, and
                administrators. Discover active societies, RSVP to upcoming events, and streamline
                approvals without scattered spreadsheets.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/clubs">
                  <Button size="lg" variant="primary">
                    <Compass className="h-5 w-5" />
                    Explore Clubs
                  </Button>
                </Link>
                <Link to="/events">
                  <Button size="lg" variant="outline">
                    <CalendarDays className="h-5 w-5 text-[#1D4ED8]" />
                    Browse Events
                  </Button>
                </Link>
                {!user && (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#1D4ED8] hover:text-[#0F1F3D] transition-colors"
                  >
                    Create Student Account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#64748B]">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1D4ED8]" />
                  Verified club directories
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1D4ED8]" />
                  One-click event RSVPs
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#1D4ED8]" />
                  Role-based coordination
                </span>
              </div>
            </div>

            {/* Hero visual dashboard preview card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-[#E2E8F0] p-6 card-shadow space-y-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#F1F5F9]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                      Next Flagship Event
                    </p>
                    <h2 className="text-base font-bold text-[#0F172A] mt-0.5">
                      Spring Semester Snapshot
                    </h2>
                  </div>
                  <Badge tone="success">Live</Badge>
                </div>

                {/* Spotlight card */}
                {spotlightEvent ? (
                  <button
                    type="button"
                    onClick={() => setSelectedEvent(spotlightEvent)}
                    className="w-full text-left rounded-2xl bg-[#0F1F3D] p-5 text-white hover:bg-[#162B52] transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-semibold">
                          {spotlightEvent.category}
                        </span>
                        <h3 className="mt-2.5 text-lg font-bold leading-snug">
                          {spotlightEvent.title}
                        </h3>
                        <p className="mt-1 text-xs text-blue-100">{spotlightEvent.clubName}</p>
                      </div>
                      <div className="bg-white text-[#0F172A] rounded-xl px-3 py-1.5 text-center shrink-0">
                        <span className="block text-[10px] font-bold text-[#1D4ED8]">
                          {spotlightEvent.monthShort}
                        </span>
                        <span className="block text-xl font-extrabold leading-none">
                          {spotlightEvent.dayNumber}
                        </span>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/20 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-50">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {spotlightEvent.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {spotlightEvent.venue}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div className="rounded-2xl bg-[#F4F6FA] border border-dashed border-[#CBD5E1] p-6 text-center space-y-1.5">
                    <CalendarDays className="h-7 w-7 text-[#1D4ED8] mx-auto" />
                    <p className="text-sm font-bold text-[#0F172A]">No events published yet</p>
                    <p className="text-xs text-[#64748B]">
                      Events added through your backend or Coordinator Portal will appear here.
                    </p>
                  </div>
                )}

                {/* Quick activity mini cards */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] p-3.5">
                    <div className="flex items-center gap-2 text-[#1D4ED8] mb-1">
                      <Users className="h-4 w-4" />
                      <span className="text-xs font-semibold">Clubs Joined</span>
                    </div>
                    <p className="text-2xl font-extrabold text-[#0F172A]">
                      {joinedClubIds.length}
                    </p>
                    <p className="text-[11px] text-[#64748B]">Saved in this session</p>
                  </div>
                  <div className="rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] p-3.5">
                    <div className="flex items-center gap-2 text-[#1D4ED8] mb-1">
                      <CalendarDays className="h-4 w-4" />
                      <span className="text-xs font-semibold">Your RSVPs</span>
                    </div>
                    <p className="text-2xl font-extrabold text-[#0F172A]">
                      {registeredEventIds.length}
                    </p>
                    <p className="text-[11px] text-[#64748B]">Upcoming events</p>
                  </div>
                </div>

                {/* Quick role access links */}
                <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#64748B] font-medium">Quick access:</span>
                  <div className="flex items-center gap-3">
                    <Link
                      to="/login?role=student"
                      className="font-semibold text-[#1D4ED8] hover:underline"
                    >
                      Student
                    </Link>
                    <Link
                      to="/login?role=coordinator"
                      className="font-semibold text-[#1D4ED8] hover:underline"
                    >
                      Coordinator
                    </Link>
                    <Link
                      to="/admin/login"
                      className="font-semibold text-[#1D4ED8] hover:underline"
                    >
                      Admin
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-7 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {HERO_STATS.map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-5 card-shadow text-center sm:text-left"
            >
              <p className="text-2xl sm:text-3xl font-extrabold text-[#1D4ED8]">{stat.value}</p>
              <p className="mt-1 text-sm font-bold text-[#0F172A]">{stat.label}</p>
              <p className="text-xs text-[#64748B] mt-0.5">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Clubs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <Badge tone="primary">Student Communities</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Featured Campus Clubs
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] max-w-xl">
              Explore thriving technical, cultural, media, and service organizations welcoming new
              members this semester.
            </p>
          </div>
          <Link to="/clubs" className="shrink-0">
            <Button variant="outline" size="sm">
              View All Clubs ({approvedClubs.length})
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {featuredClubs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredClubs.map((club) => (
              <ClubCard
                key={club.id}
                club={club}
                isJoined={joinedClubIds.includes(club.id)}
                onViewDetails={setSelectedClub}
                onToggleJoin={(c) => toggleJoinClub(c.id, c.name)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-dashed border-[#CBD5E1] p-10 text-center space-y-2">
            <Users className="h-6 w-6 text-[#1D4ED8] mx-auto" />
            <p className="text-sm font-bold text-[#0F172A]">No clubs registered yet</p>
            <p className="text-xs text-[#64748B]">
              Once clubs are added from the backend or database, they will appear here.
            </p>
          </div>
        )}
      </section>

      {/* Upcoming Events */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <Badge tone="primary">Campus Calendar</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Upcoming Events & Workshops
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] max-w-xl">
              Reserve your seat in hackathons, design seminars, cultural evenings, and hands-on
              sessions coordinated by verified clubs.
            </p>
          </div>
          <Link to="/events" className="shrink-0">
            <Button variant="outline" size="sm">
              Full Event Calendar ({approvedEvents.length})
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {upcomingEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                isRegistered={registeredEventIds.includes(event.id)}
                onViewDetails={setSelectedEvent}
                onToggleRsvp={(e) => handleEventAction(e)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-dashed border-[#CBD5E1] p-10 text-center space-y-2">
            <CalendarDays className="h-6 w-6 text-[#1D4ED8] mx-auto" />
            <p className="text-sm font-bold text-[#0F172A]">No upcoming events scheduled</p>
            <p className="text-xs text-[#64748B]">
              Events submitted by club coordinators will appear here automatically.
            </p>
          </div>
        )}
      </section>

      {/* User Roles Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
          <Badge tone="primary">Role-Based Ecosystem</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Built for Every Campus Role
          </h2>
          <p className="text-sm sm:text-base text-[#64748B]">
            Tailored permissions keep club discovery open for everyone while maintaining structured
            governance for coordinators and administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {ROLE_SHOWCASE.map((item) => (
            <div
              key={item.role}
              className="flex flex-col bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-7 card-shadow hover:card-shadow-hover transition-all"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center mb-5">
                {getRoleIcon(item.role)}
              </div>
              <h3 className="text-xl font-bold text-[#0F172A]">{item.title}</h3>
              <p className="text-sm font-semibold text-[#1D4ED8] mt-0.5">{item.subtitle}</p>
              <p className="text-sm text-[#64748B] leading-relaxed mt-3">{item.description}</p>

              <ul className="mt-5 space-y-2.5 flex-1">
                {item.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>

              {item.note && (
                <p className="mt-4 p-3 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] text-xs text-[#64748B] leading-relaxed">
                  {item.note}
                </p>
              )}

              <div className="mt-6 pt-4 border-t border-[#F1F5F9] flex items-center gap-2.5">
                <Link
                  to={item.role === 'admin' ? '/admin/login' : `/login?role=${item.role}`}
                  className="flex-1"
                >
                  <Button variant={item.role === 'student' ? 'primary' : 'outline'} fullWidth size="sm">
                    {item.role === 'admin' ? 'Admin Portal' : `${item.title.slice(0, -1)} Login`}
                  </Button>
                </Link>
                {item.role !== 'admin' && (
                  <Link to={`/register?role=${item.role}`} className="flex-1">
                    <Button variant="secondary" fullWidth size="sm">
                      Register
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="rounded-3xl bg-white border border-[#E2E8F0] p-8 sm:p-12 card-shadow">
          <div className="max-w-xl mb-10 space-y-2">
            <Badge tone="primary">Simple Workflow</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              How Campus Coordination Works
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.number} className="relative space-y-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1D4ED8] text-white font-display font-extrabold text-sm shadow-sm">
                  {step.number}
                </span>
                <h3 className="text-lg font-bold text-[#0F172A]">{step.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-[#0F1F3D] px-6 py-12 sm:px-12 sm:py-14 text-white shadow-xl shadow-slate-900/15">
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-[#1D4ED8]/25"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-1/3 -bottom-20 h-64 w-64 rounded-full bg-[#0D9488]/20"
            aria-hidden="true"
          />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to get involved at {UNIVERSITY_NAME}?
              </h2>
              <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
                Register as a Student or Club Coordinator today to join communities, manage club
                initiatives, and never miss a campus event.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link to="/register">
                <Button
                  size="lg"
                  className="bg-white text-[#1D4ED8] hover:bg-blue-50 shadow-md"
                >
                  Get Started Free
                  <ArrowRight className="h-4.5 w-4.5" />
                </Button>
              </Link>
              <Link to="/about">
                <Button
                  size="lg"
                  className="bg-white/15 text-white border border-white/30 hover:bg-white/25"
                >
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <ClubDetailModal
        club={selectedClub}
        isJoined={selectedClub ? joinedClubIds.includes(selectedClub.id) : false}
        onClose={() => setSelectedClub(null)}
        onToggleJoin={(c) => toggleJoinClub(c.id, c.name)}
      />
      <EventDetailModal
        event={selectedEvent}
        isRegistered={selectedEvent ? registeredEventIds.includes(selectedEvent.id) : false}
        onClose={() => setSelectedEvent(null)}
        onToggleRsvp={(e) => {
          setSelectedEvent(null);
          handleEventAction(e);
        }}
      />
      <EventRegistrationModal
        event={registeringEvent}
        onClose={() => setRegisteringEvent(null)}
      />
    </div>
  );
}
