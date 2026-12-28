import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  QrCode,
  TicketCheck,
  UserCircle2,
  Users,
} from 'lucide-react';
import { DashboardLayout, SidebarItem } from '../layouts/DashboardLayout';
import {
  AppNotification,
  DEMO_CERTIFICATES,
  INITIAL_ATTENDANCE,
  INITIAL_NOTIFICATIONS,
} from '../services/dashboardData';
import { useApp } from '../services/AppContext';
import { getEventGroupMeta } from '../services/eventService';
import { CampusEvent, Club, EventGroup } from '../types';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { StatCard } from '../components/ui/StatCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ClubCard } from '../components/clubs/ClubCard';
import { ClubDetailModal } from '../components/clubs/ClubDetailModal';
import { EventCard } from '../components/events/EventCard';
import { EventDetailModal } from '../components/events/EventDetailModal';
import { EventRegistrationModal } from '../components/events/EventRegistrationModal';
import { CreditSummaryCards } from '../components/credits/CreditSummaryCards';
import { CourseProgressSection } from '../components/credits/CourseProgressSection';
import { SemesterBreakdown } from '../components/credits/SemesterBreakdown';
import { CreditHistorySection } from '../components/credits/CreditHistorySection';

export function StudentDashboardPage() {
  const {
    user,
    signOut,
    creditProgram,
    creditSummary,
    creditHistory,
    joinedClubIds,
    toggleJoinClub,
    approvedClubs,
    approvedEvents,
    registeredEvents,
    hackathonCreditSummary,
    registeredEventIds,
    cancelEventRegistration,
    addToast,
  } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [eventGroupFilter, setEventGroupFilter] = useState<'all' | EventGroup>('all');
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
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS.student
  );

  const sidebarItems: SidebarItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'explore-clubs', label: 'Explore Clubs', icon: Compass },
    {
      id: 'my-clubs',
      label: 'My Clubs',
      icon: Users,
      badge: joinedClubIds.length || undefined,
    },
    { id: 'events', label: 'Campus Events', icon: CalendarDays },
    {
      id: 'registrations',
      label: 'My Registrations',
      icon: TicketCheck,
      badge: registeredEventIds.length || undefined,
    },
    { id: 'qr-attendance', label: 'QR Attendance', icon: QrCode },
    { id: 'attendance-history', label: 'Attendance History', icon: Clock },
    { id: 'credits', label: 'My Credits', icon: GraduationCap },
    { id: 'certificates', label: 'Certificates', icon: Award },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: notifications.filter((n) => !n.read).length || undefined,
    },
    { id: 'profile', label: 'Profile', icon: UserCircle2 },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#E2E8F0] p-8 sm:p-10 text-center card-shadow space-y-5">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">
            <Lock className="h-6 w-6 text-[#1D4ED8]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#0F172A]">Student Dashboard Access</h1>
            <p className="text-sm text-[#64748B]">
              Sign in as a Student to explore clubs, RSVP to campus events, view QR attendance, and
              track your course credits.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/login?role=student">
              <Button variant="primary" size="lg">
                Sign In as Student
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/register?role=student">
              <Button variant="outline" size="lg">
                Register
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const q = searchQuery.trim().toLowerCase();
  const myClubs = approvedClubs.filter((c) => joinedClubIds.includes(c.id));
  const myEvents = approvedEvents.filter((e) => registeredEventIds.includes(e.id));
  const filteredClubs = approvedClubs.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
  );
  const filteredEvents = approvedEvents.filter((e) => {
    if (eventGroupFilter !== 'all' && e.eventGroup !== eventGroupFilter) return false;
    if (!q) return true;
    return e.title.toLowerCase().includes(q) || e.clubName.toLowerCase().includes(q);
  });

  const activeTitle = sidebarItems.find((i) => i.id === activeTab)?.label ?? 'Dashboard';

  return (
    <DashboardLayout
      user={user}
      roleAccentLabel="Student Portal"
      items={sidebarItems}
      activeItem={activeTab}
      onSelectItem={setActiveTab}
      pageTitle={activeTitle}
      pageSubtitle={`${creditProgram.courseName} · ${creditProgram.academicYear}`}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={notifications}
      onMarkAllNotificationsRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      }
      onMarkNotificationRead={(id) =>
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
      }
      onLogout={() => {
        signOut();
        navigate('/');
      }}
      headerActions={
        <Button
          variant="teal"
          size="sm"
          onClick={() => setActiveTab('credits')}
          className="hidden sm:inline-flex"
        >
          <GraduationCap className="h-4 w-4" />
          {creditSummary.earnedCredits}/{creditSummary.totalRequiredCredits} cr
        </Button>
      }
    >
      {/* DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Welcome Banner */}
          <section className="rounded-2xl bg-[#0F1F3D] text-white p-5 sm:p-7 card-shadow flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                  Welcome back
                </p>
                <span className="sm:hidden px-2.5 py-0.5 rounded-full bg-teal-400/20 text-teal-200 text-[11px] font-bold tabular-nums">
                  {creditSummary.earnedCredits}/{creditSummary.totalRequiredCredits} cr
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight break-words">
                {user.fullName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 break-words">
                {user.department}
                {user.studentId ? ` · ID: ${user.studentId}` : ''} · {creditProgram.academicYear || 'Active Term'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="teal" size="sm" onClick={() => setActiveTab('credits')}>
                View My Credits
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
                onClick={() => setActiveTab('explore-clubs')}
              >
                Explore Clubs
              </Button>
            </div>
          </section>

          {/* Student KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="My Clubs"
              value={myClubs.length}
              subtext={`${approvedClubs.length} approved on campus`}
              icon={<Users className="h-5 w-5" />}
              badgeText="Active"
              badgeTone="primary"
            />
            <StatCard
              label="Registered Events"
              value={myEvents.length}
              subtext={`${approvedEvents.length} approved events`}
              icon={<TicketCheck className="h-5 w-5" />}
              iconBg="bg-[#F0FDFA] text-[#0D9488] border-[#CCFBF1]"
              badgeText="RSVPs"
              badgeTone="teal"
            />
            <StatCard
              label="Credits Earned"
              value={`${creditSummary.earnedCredits} / ${creditSummary.totalRequiredCredits}`}
              subtext={`${creditSummary.remainingCredits} credits remaining`}
              icon={<GraduationCap className="h-5 w-5" />}
              iconBg="bg-[#0F1F3D]/8 text-[#0F1F3D] border-[#0F1F3D]/15"
              badgeText={`${creditSummary.progressPercent}%`}
              badgeTone="teal"
            />
            <StatCard
              label="Certificates"
              value={DEMO_CERTIFICATES.length}
              subtext={DEMO_CERTIFICATES.length === 0 ? 'No certificates issued yet' : 'Issued records'}
              icon={<Award className="h-5 w-5" />}
              iconBg="bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]"
              badgeText={DEMO_CERTIFICATES.length === 0 ? 'Empty' : 'Earned'}
              badgeTone={DEMO_CERTIFICATES.length === 0 ? 'neutral' : 'navy'}
            />
          </div>

          {/* Dedicated Credit Summary Section */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">Course Credit Summary</h2>
                <p className="text-xs text-[#64748B]">
                  Remaining Credits = Total Required Credits − Credits Earned (dynamically
                  calculated)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('credits')}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Full breakdown &amp; history →
              </button>
            </div>
            <CreditSummaryCards summary={creditSummary} />

            {/* Hackathon Credit Progress (Max 10 Credits Cap) */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 card-shadow space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                      Hackathon Credit Limit
                    </h3>
                    {hackathonCreditSummary.limitReached ? (
                      <Badge tone="warning">10-Credit Limit Reached</Badge>
                    ) : (
                      <Badge tone="primary">Max {hackathonCreditSummary.maxHackathonCredits} cr cap</Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#64748B]">
                    Group 2 and Group 3 events are Non-CGPA (0 credits) and do not count toward this
                    limit or degree CGPA credits.
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-xl sm:text-2xl font-extrabold text-[#1D4ED8]">
                    {hackathonCreditSummary.earnedHackathonCredits}{' '}
                    <span className="text-sm font-semibold text-[#64748B]">
                      / {hackathonCreditSummary.maxHackathonCredits} credits
                    </span>
                  </p>
                  <p className="text-[11px] text-[#64748B]">
                    {hackathonCreditSummary.remainingHackathonCredits} remaining ·{' '}
                    {hackathonCreditSummary.hackathonEventsCount} hackathon(s) registered
                  </p>
                </div>
              </div>
              <div
                className="h-2.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden"
                role="progressbar"
                aria-valuenow={hackathonCreditSummary.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Hackathon credit progress"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    hackathonCreditSummary.limitReached ? 'bg-amber-500' : 'bg-[#1D4ED8]'
                  }`}
                  style={{ width: `${hackathonCreditSummary.progressPercent}%` }}
                />
              </div>
              {hackathonCreditSummary.wasCapped && (
                <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  Your registered hackathon credits ({hackathonCreditSummary.rawHackathonCredits}{' '}
                  cr) exceed the maximum allowed cap of {hackathonCreditSummary.maxHackathonCredits}{' '}
                  credits and are capped accordingly.
                </p>
              )}
            </div>
          </section>

          {/* ALL Admin-Approved Upcoming Events (Direct registration, no club join needed) */}
          <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                  Upcoming Approved Campus Events ({filteredEvents.length})
                </h3>
                <p className="text-xs text-[#64748B]">
                  Register directly for any approved club event — no need to join the club first
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'group_2', label: 'Group 2 (Non-CGPA)' },
                    { id: 'group_3', label: 'Group 3 (Non-CGPA)' },
                    { id: 'hackathon', label: 'Hackathons' },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setEventGroupFilter(pill.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      eventGroupFilter === pill.id
                        ? 'bg-[#0F1F3D] text-white border-[#0F1F3D]'
                        : 'bg-[#F4F6FA] text-[#64748B] border-transparent hover:text-[#0F1F3D]'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredEvents.map((ev) => {
                  const isReg = registeredEventIds.includes(ev.id);
                  const meta = getEventGroupMeta(ev.eventGroup);
                  const full = ev.registeredCount >= ev.capacity;
                  return (
                    <article
                      key={ev.id}
                      className="flex flex-col justify-between gap-4 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#93C5FD] transition-colors"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone={meta.badgeTone}>
                            {ev.isNonCgpa
                              ? `${meta.shortLabel} · 0 Credits`
                              : `Hackathon · ${ev.credits ?? 0} cr`}
                          </Badge>
                          {ev.subEvents && ev.subEvents.length > 0 && (
                            <Badge tone="teal">
                              {ev.subEvents.length} sub-event
                              {ev.subEvents.length === 1 ? '' : 's'}
                            </Badge>
                          )}
                          <Badge tone="navy">{ev.clubName}</Badge>
                        </div>
                        <h4 className="text-sm sm:text-base font-bold text-[#0F172A] leading-snug">
                          {ev.title}
                        </h4>
                        <p className="text-xs text-[#64748B]">
                          {ev.displayDate} · {ev.time}
                        </p>
                        <p className="text-xs text-[#64748B] truncate">{ev.venue}</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                        <span className="text-xs font-semibold text-[#0F172A] tabular-nums">
                          {ev.registeredCount}/{ev.capacity} seats
                        </span>
                        <div className="flex items-center gap-1.5 w-full sm:w-auto">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 sm:flex-none"
                            onClick={() => setSelectedEvent(ev)}
                          >
                            Details
                          </Button>
                          <Button
                            variant={isReg ? 'secondary' : 'primary'}
                            size="sm"
                            className="flex-1 sm:flex-none"
                            disabled={full && !isReg}
                            onClick={() => handleEventAction(ev)}
                          >
                            {isReg ? 'Registered' : full ? 'Full' : 'Register'}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={<CalendarDays className="h-5 w-5" />}
                title="No matching approved events"
                description="Once an Administrator approves upcoming club events, they will appear here for direct student registration."
              />
            )}
          </section>

          {/* My Clubs */}
          <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#0F172A]">My Clubs</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('explore-clubs')}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Discover more
                </button>
              </div>
              {myClubs.length > 0 ? (
                <div className="space-y-2.5">
                  {myClubs.slice(0, 3).map((club) => (
                    <div
                      key={club.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] truncate">{club.name}</p>
                        <p className="text-xs text-[#64748B] truncate">{club.meetingSchedule}</p>
                      </div>
                      <Badge tone="teal">{club.category}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Compass className="h-5 w-5" />}
                  title="No clubs joined yet"
                  description="Joining a club is optional — you can still register for any approved club event above."
                  action={
                    <Button variant="primary" size="sm" onClick={() => setActiveTab('explore-clubs')}>
                      Explore Clubs
                    </Button>
                  }
                />
              )}
          </section>
        </div>
      )}

      {/* EXPLORE CLUBS */}
      {activeTab === 'explore-clubs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {filteredClubs.map((club) => (
            <ClubCard
              key={club.id}
              club={club}
              isJoined={joinedClubIds.includes(club.id)}
              onViewDetails={setSelectedClub}
              onToggleJoin={(c) => toggleJoinClub(c.id, c.name)}
            />
          ))}
        </div>
      )}

      {/* MY CLUBS */}
      {activeTab === 'my-clubs' && (
        myClubs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {myClubs.map((club) => (
              <ClubCard
                key={club.id}
                club={club}
                isJoined
                onViewDetails={setSelectedClub}
                onToggleJoin={(c) => toggleJoinClub(c.id, c.name)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Users className="h-5 w-5" />}
            title="You haven't joined any clubs yet"
            description="Browse active campus clubs and submit a join request in one click."
            action={
              <Button variant="primary" size="sm" onClick={() => setActiveTab('explore-clubs')}>
                Browse Clubs
              </Button>
            }
          />
        )
      )}

      {/* CAMPUS EVENTS */}
      {activeTab === 'events' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'All Approved' },
                { id: 'group_2', label: 'Group 2 (Non-CGPA · 0 cr)' },
                { id: 'group_3', label: 'Group 3 (Non-CGPA · 0 cr)' },
                { id: 'hackathon', label: 'Hackathons' },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setEventGroupFilter(pill.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  eventGroupFilter === pill.id
                    ? 'bg-[#0F1F3D] text-white border-[#0F1F3D]'
                    : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#0F1F3D]'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
          {filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredEvents.map((event) => (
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
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="No matching approved events"
              description="Switch the event group filter or wait for Administrator approval of new club events."
            />
          )}
        </div>
      )}

      {/* MY REGISTRATIONS */}
      {activeTab === 'registrations' && (
        myEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {myEvents.map((event) => {
              const rawRec = registeredEvents.find((r) => r.id === event.id);
              const myEntry = rawRec?.registrants.find((r) => r.userId === user.id);
              return (
                <div key={event.id} className="space-y-2">
                  <EventCard
                    event={event}
                    isRegistered
                    onViewDetails={setSelectedEvent}
                    onToggleRsvp={(e) => handleEventAction(e)}
                  />
                  {myEntry?.selectedSubEvents && myEntry.selectedSubEvents.length > 0 && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E2E8F0] space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        Your Sub-Events
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {myEntry.selectedSubEvents.map((se) => (
                          <Badge key={se} tone="teal">
                            {se}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<TicketCheck className="h-5 w-5" />}
            title="No event registrations yet"
            description="Reserve seats for upcoming workshops, hackathons, and cultural events."
            action={
              <Button variant="primary" size="sm" onClick={() => setActiveTab('events')}>
                Browse Campus Events
              </Button>
            }
          />
        )
      )}

      {/* QR ATTENDANCE */}
      {activeTab === 'qr-attendance' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 card-shadow max-w-xl mx-auto text-center space-y-5">
          <Badge tone="teal">Digital Student Pass</Badge>
          <div>
            <h2 className="text-xl font-extrabold text-[#0F172A]">{user.fullName}</h2>
            <p className="text-xs font-mono text-[#64748B] mt-1">
              {user.studentId || 'ID pending'} · {user.department}
            </p>
          </div>
          <div className="mx-auto w-full max-w-[224px] aspect-square p-4 rounded-2xl bg-[#F8FAFC] border-2 border-dashed border-[#CBD5E1] flex items-center justify-center">
            <QrCode className="w-full h-full max-w-[160px] text-[#0F1F3D]" />
          </div>
          <p className="text-xs text-[#64748B] leading-relaxed">
            QR check-in token generation will activate once connected to your backend service.
          </p>
        </section>
      )}

      {/* ATTENDANCE HISTORY */}
      {activeTab === 'attendance-history' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <h2 className="text-lg font-bold text-[#0F172A]">Event Participation &amp; Attendance</h2>
          <div className="table-scroll">
            <table className="w-full min-w-[600px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 pr-4">Event</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 pl-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {INITIAL_ATTENDANCE.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#0F172A]">{rec.eventTitle}</p>
                      <p className="text-xs text-[#64748B]">{rec.clubName}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs tabular-nums">{rec.date}</td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B]">{rec.venue}</td>
                    <td className="py-3.5 pl-4 text-right">
                      <Badge
                        tone={
                          rec.status === 'present'
                            ? 'teal'
                            : rec.status === 'late'
                              ? 'warning'
                              : 'danger'
                        }
                      >
                        {rec.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MY CREDITS (Full Course Credit Tracking System!) */}
      {activeTab === 'credits' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                Course Credit Overview
              </h2>
              <p className="text-xs text-[#64748B]">
                {creditProgram.courseName} · Updated{' '}
                {new Date(creditProgram.updatedAt).toLocaleDateString()}
              </p>
            </div>
            <Badge tone="teal">Dynamic Calculation</Badge>
          </div>
          <CreditSummaryCards summary={creditSummary} />
          <CourseProgressSection summary={creditSummary} />
          <SemesterBreakdown summary={creditSummary} />
          <CreditHistorySection history={creditHistory} />
        </div>
      )}

      {/* CERTIFICATES */}
      {activeTab === 'certificates' && (
        DEMO_CERTIFICATES.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DEMO_CERTIFICATES.map((cert) => (
              <article
                key={cert.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] flex items-center justify-center">
                      <Award className="h-5 w-5 text-[#0D9488]" />
                    </div>
                    <Badge tone="navy">{cert.type}</Badge>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A]">{cert.title}</h3>
                    <p className="text-xs text-[#64748B] mt-1">{cert.issuerClub}</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs">
                  <span className="font-mono text-[#64748B]">{cert.credentialCode}</span>
                  <button
                    type="button"
                    onClick={() =>
                      addToast(
                        'Certificate verification',
                        `${cert.credentialCode} ready for backend verification.`,
                        'info'
                      )
                    }
                    className="font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                  >
                    Verify
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Award className="h-5 w-5" />}
            title="No certificates issued yet"
            description="Certificates earned from club events and achievements will appear here."
          />
        )
      )}

      {/* NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        notifications.length > 0 ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#F1F5F9] card-shadow">
            {notifications.map((n) => (
              <div key={n.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">{n.title}</p>
                  <p className="text-xs text-[#64748B] mt-1">{n.message}</p>
                </div>
                <Badge tone={n.read ? 'neutral' : 'teal'}>{n.read ? 'Read' : 'New'}</Badge>
              </div>
            ))}
          </section>
        ) : (
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title="No notifications yet"
            description="Updates about clubs, event reminders, and credits will appear here."
          />
        )
      )}

      {/* PROFILE */}
      {activeTab === 'profile' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 card-shadow max-w-2xl space-y-5">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-[#0F1F3D] text-white font-display font-extrabold text-lg flex items-center justify-center">
              {user.fullName
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0])
                .join('')}
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">{user.fullName}</h2>
              <p className="text-sm text-[#64748B]">{user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs text-[#64748B]">College Name</p>
              <p className="font-semibold text-[#0F172A] mt-0.5">
                {user.collegeName || 'Not provided'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs text-[#64748B]">College ID</p>
              <p className="font-mono font-bold text-[#1D4ED8] mt-0.5">
                {user.collegeId || 'Not provided'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs text-[#64748B]">Student ID</p>
              <p className="font-mono font-bold text-[#1D4ED8] mt-0.5">
                {user.studentId || 'Pending assignment'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs text-[#64748B]">Department</p>
              <p className="font-semibold text-[#0F172A] mt-0.5">{user.department}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs text-[#64748B]">Program</p>
              <p className="font-semibold text-[#0F172A] mt-0.5">
                {creditProgram.courseName || 'Not configured'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs text-[#64748B]">Year of Study</p>
              <p className="font-semibold text-[#0F172A] mt-0.5">
                {user.yearOfStudy || 'Undergraduate'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#CCFBF1] rounded-xl p-3">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Verified university student profile
          </div>
        </section>
      )}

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
    </DashboardLayout>
  );
}
