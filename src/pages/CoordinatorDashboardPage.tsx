import { FormEvent, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Plus,
  QrCode,
  TicketCheck,
  Trash2,
  UserCircle2,
  Users,
} from 'lucide-react';
import { DashboardLayout, SidebarItem } from '../layouts/DashboardLayout';
import { CLUBS } from '../services/mockData';
import { ClubCategory, EventCategory, EventGroup, SubEvent } from '../types';
import {
  MAX_HACKATHON_CREDITS,
  RegisteredEventRecord,
  getEventGroupMeta,
} from '../services/eventService';
import {
  AppNotification,
  CLUB_MEMBERS_DEMO,
  INITIAL_ATTENDANCE,
  INITIAL_NOTIFICATIONS,
  MONTHLY_PARTICIPATION_SERIES,
} from '../services/dashboardData';
import { useApp } from '../services/AppContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';
import { StatCard } from '../components/ui/StatCard';
import { AnalyticsBarChart } from '../components/ui/AnalyticsBarChart';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Modal } from '../components/ui/Modal';

export function CoordinatorDashboardPage() {
  const {
    user,
    signOut,
    creditSummary,
    creditProgram,
    registeredClubs,
    submitClubRegistration,
    editClubDetails,
    registeredEvents,
    submitEventProposal,
    removeEventProposal,
    saveEventSubEvents,
    addToast,
  } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS.coordinator
  );

  const myClubRecords = useMemo(
    () =>
      registeredClubs.filter(
        (c) =>
          (user?.email && c.coordinatorEmail.toLowerCase() === user.email.toLowerCase()) ||
          (user?.clubName && c.clubName.toLowerCase() === user.clubName.toLowerCase())
      ),
    [registeredClubs, user?.email, user?.clubName]
  );

  const myApprovedClubs = useMemo(
    () => myClubRecords.filter((c) => c.status === 'approved'),
    [myClubRecords]
  );

  const [selectedClubId, setSelectedClubId] = useState<string>('');
  const [selectedEventClubId, setSelectedEventClubId] = useState<string>('');
  const [createClubModalOpen, setCreateClubModalOpen] = useState(false);

  // Active club record shown in My Club editor
  const myClubRecord = useMemo(
    () =>
      myClubRecords.find((c) => c.id === selectedClubId) ?? myClubRecords[0] ?? null,
    [myClubRecords, selectedClubId]
  );

  // Organizing club targeted by Create Event
  const eventTargetClub = useMemo(
    () =>
      myApprovedClubs.find((c) => c.id === selectedEventClubId) ?? myApprovedClubs[0] ?? null,
    [myApprovedClubs, selectedEventClubId]
  );

  const myClub = useMemo(
    () =>
      myClubRecord
        ? {
            name: myClubRecord.clubName,
            shortName: myClubRecord.shortName,
            category: myClubRecord.category,
            description: myClubRecord.description,
            meetingSchedule: myClubRecord.meetingSchedule,
            venue: myClubRecord.venue,
            coordinator: myClubRecord.coordinatorName,
            membersCount: myClubRecord.expectedMembers,
            openForRecruitment: myClubRecord.status === 'approved',
          }
        : CLUBS[0] ?? null,
    [myClubRecord]
  );

  // Edit existing selected club form state
  const [clubFormName, setClubFormName] = useState(myClubRecord?.clubName || user?.clubName || '');
  const [clubFormCategory, setClubFormCategory] = useState<ClubCategory>(
    myClubRecord?.category || 'Technology'
  );
  const [clubFormDesc, setClubFormDesc] = useState(myClubRecord?.description || '');
  const [clubFormSchedule, setClubFormSchedule] = useState(myClubRecord?.meetingSchedule || '');
  const [clubFormVenue, setClubFormVenue] = useState(myClubRecord?.venue || '');
  const [clubFormExpected, setClubFormExpected] = useState(
    String(myClubRecord?.expectedMembers ?? '')
  );

  // Separate New Club modal form state
  const [newClubName, setNewClubName] = useState('');
  const [newClubCategory, setNewClubCategory] = useState<ClubCategory>('Technology');
  const [newClubSchedule, setNewClubSchedule] = useState('');
  const [newClubVenue, setNewClubVenue] = useState('');
  const [newClubExpected, setNewClubExpected] = useState('');
  const [newClubDesc, setNewClubDesc] = useState('');

  const selectClubForEditing = (club: typeof myClubRecord) => {
    if (!club) return;
    setSelectedClubId(club.id);
    setClubFormName(club.clubName);
    setClubFormCategory(club.category);
    setClubFormDesc(club.description);
    setClubFormSchedule(club.meetingSchedule);
    setClubFormVenue(club.venue);
    setClubFormExpected(String(club.expectedMembers ?? ''));
  };

  const openNewEventForClub = (clubId?: string) => {
    if (clubId) setSelectedEventClubId(clubId);
    setActiveTab('create-event');
  };

  const handleCreateNewClub = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (newClubName.trim().length < 2) {
      addToast('Missing club name', 'Please enter a valid club name.', 'warning');
      return;
    }
    const res = submitClubRegistration({
      clubName: newClubName.trim(),
      category: newClubCategory,
      description: newClubDesc.trim() || 'Club proposal submitted for administrator review.',
      department: user.department,
      coordinatorId: user.id,
      coordinatorName: user.fullName,
      coordinatorEmail: user.email,
      meetingSchedule: newClubSchedule.trim() || 'To be announced',
      venue: newClubVenue.trim() || 'To be assigned',
      expectedMembers: Math.max(0, Number(newClubExpected) || 0),
    });
    if (res.ok) {
      addToast(
        'Club submitted for approval',
        `${res.record.clubName} is now pending Administrator approval.`,
        'success'
      );
      setSelectedClubId(res.record.id);
      setClubFormName(res.record.clubName);
      setClubFormCategory(res.record.category);
      setClubFormDesc(res.record.description);
      setClubFormSchedule(res.record.meetingSchedule);
      setClubFormVenue(res.record.venue);
      setClubFormExpected(String(res.record.expectedMembers ?? ''));
      setNewClubName('');
      setNewClubCategory('Technology');
      setNewClubSchedule('');
      setNewClubVenue('');
      setNewClubExpected('');
      setNewClubDesc('');
      setCreateClubModalOpen(false);
      setActiveTab('my-club');
    } else {
      addToast('Unable to create club', res.error, 'warning');
    }
  };

  const handleSaveClub = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!clubFormName.trim()) {
      addToast('Missing club name', 'Please enter your club name.', 'warning');
      return;
    }
    if (myClubRecord) {
      editClubDetails(myClubRecord.id, {
        clubName: clubFormName.trim(),
        category: clubFormCategory,
        description: clubFormDesc.trim() || myClubRecord.description,
        meetingSchedule: clubFormSchedule.trim() || 'To be announced',
        venue: clubFormVenue.trim() || 'To be assigned',
        expectedMembers: Math.max(0, Number(clubFormExpected) || 0),
      });
    } else {
      const res = submitClubRegistration({
        clubName: clubFormName.trim(),
        category: clubFormCategory,
        description: clubFormDesc.trim() || 'Club proposal submitted for administrator review.',
        department: user.department,
        coordinatorId: user.id,
        coordinatorName: user.fullName,
        coordinatorEmail: user.email,
        meetingSchedule: clubFormSchedule.trim() || 'To be announced',
        venue: clubFormVenue.trim() || 'To be assigned',
        expectedMembers: Math.max(0, Number(clubFormExpected) || 0),
      });
      if (res.ok) {
        setSelectedClubId(res.record.id);
        addToast(
          'Club submitted for approval',
          `${res.record.clubName} is now pending review by the Administrator.`,
          'success'
        );
      }
    }
  };

  const myClubEvents = useMemo(() => {
    const ownedClubIds = new Set(myClubRecords.map((c) => c.id));
    return registeredEvents.filter(
      (e) =>
        ownedClubIds.has(e.clubId) ||
        (user?.email && e.coordinatorEmail.toLowerCase() === user.email.toLowerCase())
    );
  }, [registeredEvents, myClubRecords, user?.email]);

  const eventsList = myClubEvents;

  const [eventToDelete, setEventToDelete] = useState<RegisteredEventRecord | null>(null);
  const [qrActive, setQrActive] = useState(true);
  const [checkedInCount, setCheckedInCount] = useState(0);

  // Create event form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('Workshop');
  const [eventGroup, setEventGroup] = useState<EventGroup>('group_2');
  const [hackathonCredits, setHackathonCredits] = useState('2');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [venue, setVenue] = useState('');
  const [description, setDescription] = useState('');
  const [capacity, setCapacity] = useState('60');
  const [subEventsDraft, setSubEventsDraft] = useState<SubEvent[]>([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubSchedule, setNewSubSchedule] = useState('');

  // Modal to manage sub-events on an existing event (e.g., Rangasthalam / Hack2.0 Vision)
  const [editingSubEventFor, setEditingSubEventFor] = useState<RegisteredEventRecord | null>(null);
  const [modalSubList, setModalSubList] = useState<SubEvent[]>([]);
  const [modalSubName, setModalSubName] = useState('');
  const [modalSubSchedule, setModalSubSchedule] = useState('');

  const sidebarItems: SidebarItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-club', label: 'My Club', icon: Building2 },
    { id: 'members', label: 'Club Members', icon: Users },
    { id: 'create-event', label: 'Create Event', icon: CalendarPlus },
    { id: 'manage-events', label: 'Manage Events', icon: CalendarDays },
    { id: 'registrations', label: 'Event Registrations', icon: TicketCheck },
    { id: 'qr-attendance', label: 'QR Attendance', icon: QrCode },
    { id: 'attendance-history', label: 'Attendance History', icon: Clock },
    { id: 'credit-info', label: 'Credit Information', icon: GraduationCap },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: notifications.filter((n) => !n.read).length || undefined,
    },
    { id: 'profile', label: 'Profile', icon: UserCircle2 },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  if (!user || (user.role !== 'coordinator' && user.role !== 'admin')) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#E2E8F0] p-8 sm:p-10 text-center card-shadow space-y-5">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">
            <Lock className="h-6 w-6 text-[#1D4ED8]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#0F172A]">
              Club Coordinator Access Required
            </h1>
            <p className="text-sm text-[#64748B]">
              Sign in as a Club Coordinator to manage club members, create events, and track QR
              attendance.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/login?role=coordinator">
              <Button variant="primary" size="lg">
                Sign In as Coordinator
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/">
              <Button variant="outline" size="lg">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalRegistrations = eventsList.reduce((sum, e) => sum + e.registrants.length, 0);

  const handleCreateEvent = (e: FormEvent) => {
    e.preventDefault();
    if (!eventTargetClub) {
      addToast(
        'Club approval required',
        'You need at least one approved club before submitting events.',
        'warning'
      );
      return;
    }

    const result = submitEventProposal({
      title,
      clubId: eventTargetClub.id,
      clubName: eventTargetClub.clubName,
      coordinatorEmail: user.email,
      category: eventGroup === 'hackathon' ? 'Hackathon' : category,
      eventGroup,
      credits: eventGroup === 'hackathon' ? Number(hackathonCredits) || 0 : 0,
      date,
      time,
      venue,
      description,
      capacity: Math.max(1, Number(capacity) || 60),
      subEvents: subEventsDraft,
    });

    if (!result.ok) {
      addToast('Missing fields', result.error, 'warning');
      return;
    }

    setTitle('');
    setEventGroup('group_2');
    setHackathonCredits('2');
    setDate('');
    setTime('');
    setVenue('');
    setDescription('');
    setCapacity('60');
    setSubEventsDraft([]);
    setNewSubName('');
    setNewSubSchedule('');
    setActiveTab('manage-events');
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredMembers = CLUB_MEMBERS_DEMO.filter(
    (m) =>
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.studentId.toLowerCase().includes(q) ||
      m.dept.toLowerCase().includes(q)
  );

  const activeTitle = sidebarItems.find((i) => i.id === activeTab)?.label ?? 'Dashboard';

  return (
    <DashboardLayout
      user={user}
      roleAccentLabel="Coordinator Hub"
      items={sidebarItems}
      activeItem={activeTab}
      onSelectItem={setActiveTab}
      pageTitle={activeTitle}
      pageSubtitle={myClub?.name || user.clubName || 'No club assigned yet'}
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
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCreateClubModalOpen(true)}
            className="hidden sm:inline-flex"
          >
            <Plus className="h-4 w-4 text-[#0D9488]" />
            New Club
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => openNewEventForClub(myClubRecord?.status === 'approved' ? myClubRecord.id : undefined)}
            className="hidden sm:inline-flex"
          >
            <CalendarPlus className="h-4 w-4" />
            New Event
          </Button>
        </div>
      }
    >
      {/* DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Mobile quick action buttons (desktop uses top bar) */}
          <div className="grid grid-cols-2 gap-2.5 sm:hidden">
            <Button
              variant="outline"
              size="sm"
              fullWidth
              onClick={() => setCreateClubModalOpen(true)}
            >
              <Plus className="h-4 w-4 text-[#0D9488]" />
              New Club
            </Button>
            <Button
              variant="primary"
              size="sm"
              fullWidth
              onClick={() =>
                openNewEventForClub(
                  myClubRecord?.status === 'approved' ? myClubRecord.id : undefined
                )
              }
            >
              <CalendarPlus className="h-4 w-4" />
              New Event
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              label="Total Club Members"
              value={myClub?.membersCount ?? CLUB_MEMBERS_DEMO.length}
              subtext={myClub ? (myClub.openForRecruitment ? 'Recruitment open' : 'Recruitment paused') : 'No club assigned'}
              icon={<Users className="h-5 w-5" />}
              badgeText={myClub ? 'Active' : 'Empty'}
              badgeTone={myClub ? 'teal' : 'neutral'}
            />
            <StatCard
              label="Upcoming Events"
              value={eventsList.length}
              subtext="Managed by your club"
              icon={<CalendarDays className="h-5 w-5" />}
              iconBg="bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]"
              badgeText={eventsList.length > 0 ? 'Active' : 'Empty'}
              badgeTone={eventsList.length > 0 ? 'primary' : 'neutral'}
            />
            <StatCard
              label="Event Registrations"
              value={totalRegistrations}
              subtext="Combined RSVP seats"
              icon={<TicketCheck className="h-5 w-5" />}
              iconBg="bg-[#F0FDFA] text-[#0D9488] border-[#CCFBF1]"
              badgeText="Live sum"
              badgeTone="teal"
            />
            <StatCard
              label="Avg. Attendance"
              value="0%"
              subtext="No sessions recorded yet"
              icon={<QrCode className="h-5 w-5" />}
              iconBg="bg-[#0F1F3D]/8 text-[#0F1F3D] border-[#0F1F3D]/15"
              badgeText="Pending"
              badgeTone="neutral"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7">
              <AnalyticsBarChart
                title="Event Participation Analytics"
                subtitle="Turnout trend for recent club events (demo data)"
                primaryLabel="Attendance"
                secondaryLabel="Registrations"
                data={MONTHLY_PARTICIPATION_SERIES.map((p) => ({
                  label: p.label,
                  primary: Math.round(p.registrations * 0.14),
                  secondary: Math.round(p.registrations * 0.17),
                }))}
              />
            </div>

            <section className="xl:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">Club Performance</h3>
                <Badge tone={myClub ? 'teal' : 'neutral'}>{myClub ? 'Active' : 'Empty'}</Badge>
              </div>
              <div className="space-y-3 text-sm">
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-xs font-semibold text-[#64748B]">Active Club</p>
                  <p className="font-bold text-[#0F172A] mt-0.5">
                    {myClub?.name || user.clubName || 'No club assigned yet'}
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    {myClub?.meetingSchedule || 'Configure schedule once club is linked.'}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#64748B]">RSVP-to-Attendance Ratio</span>
                    <span className="text-[#0D9488] tabular-nums">0%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div className="h-full w-0 rounded-full bg-[#0D9488]" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-[#64748B]">Scheduled Events</span>
                    <span className="text-[#1D4ED8] tabular-nums">{eventsList.length}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1D4ED8]"
                      style={{ width: `${Math.min(100, eventsList.length * 16)}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* MY CLUB(S) */}
      {activeTab === 'my-club' && (
        <div className="space-y-6">
          {/* Header & Multi-Club Grid */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                My Clubs ({myClubRecords.length})
              </h2>
              <p className="text-xs text-[#64748B]">
                Manage existing clubs, register new clubs for approval, or launch a new event for a specific club
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="teal" size="sm" onClick={() => setCreateClubModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Create New Club
              </Button>
              {myApprovedClubs.length > 0 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    openNewEventForClub(
                      myClubRecord?.status === 'approved' ? myClubRecord.id : myApprovedClubs[0].id
                    )
                  }
                >
                  <CalendarPlus className="h-4 w-4" />
                  New Event Register
                </Button>
              )}
            </div>
          </div>

          {myClubRecords.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {myClubRecords.map((club) => {
                const isSelected = myClubRecord?.id === club.id;
                const clubEventCount = myClubEvents.filter((e) => e.clubId === club.id).length;
                return (
                  <article
                    key={club.id}
                    onClick={() => selectClubForEditing(club)}
                    className={`rounded-2xl border p-5 space-y-3 cursor-pointer transition-all card-shadow ${
                      isSelected
                        ? 'bg-[#EFF6FF]/60 border-[#1D4ED8]'
                        : 'bg-white border-[#E2E8F0] hover:border-[#93C5FD]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          <Badge
                            tone={
                              club.status === 'approved'
                                ? 'teal'
                                : club.status === 'rejected'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {club.status === 'approved'
                              ? 'Approved'
                              : club.status === 'rejected'
                                ? 'Rejected'
                                : 'Pending'}
                          </Badge>
                          <Badge tone="navy">{club.category}</Badge>
                        </div>
                        <h3 className="text-base font-bold text-[#0F172A] truncate">
                          {club.clubName}
                        </h3>
                        <p className="text-xs text-[#64748B] truncate">
                          {club.venue} · {club.meetingSchedule}
                        </p>
                      </div>
                      <span className="h-10 w-10 rounded-xl bg-[#0F1F3D] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                        {club.shortName}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
                      <span className="text-xs text-[#64748B] tabular-nums">
                        {club.expectedMembers} members · {clubEventCount} event
                        {clubEventCount === 1 ? '' : 's'}
                      </span>
                      {club.status === 'approved' && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            openNewEventForClub(club.id);
                          }}
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          New Event
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Edit Selected Club Form */}
          <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 card-shadow space-y-6 max-w-3xl">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {myClubRecord ? (
                    <Badge
                      tone={
                        myClubRecord.status === 'approved'
                          ? 'teal'
                          : myClubRecord.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {myClubRecord.status === 'approved'
                        ? 'Approved by Admin'
                        : myClubRecord.status === 'rejected'
                          ? 'Rejected'
                          : 'Pending Admin Approval'}
                    </Badge>
                  ) : (
                    <Badge tone="neutral">Not Registered</Badge>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                  {myClubRecord ? myClubRecord.clubName : 'Register Your First Club'}
                </h2>
                <p className="text-sm text-[#64748B]">
                  {myClubRecord
                    ? myClubRecord.status === 'approved'
                      ? 'Your club is approved and visible in the Admin Dashboard and Explore Clubs.'
                      : 'Once the Administrator approves your club, full details will appear on the Admin Dashboard.'
                    : 'Submit your club details below to send it to the Administrator for Approve/Reject review.'}
                </p>
              </div>
              {myClubRecord?.status === 'approved' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => openNewEventForClub(myClubRecord.id)}
                >
                  <CalendarPlus className="h-4 w-4" />
                  New Event for {myClubRecord.shortName}
                </Button>
              )}
            </div>

            <form onSubmit={handleSaveClub} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Club Name"
                value={clubFormName}
                onChange={(e) => setClubFormName(e.target.value)}
                placeholder="Enter club name"
                required
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#0F172A]">Category</label>
                <select
                  value={clubFormCategory}
                  onChange={(e) => setClubFormCategory(e.target.value as ClubCategory)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                >
                  <option value="Technology">Technology</option>
                  <option value="Robotics & AI">Robotics &amp; AI</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Sports">Sports</option>
                  <option value="Literary">Literary</option>
                  <option value="Community Service">Community Service</option>
                  <option value="Photography & Media">Photography &amp; Media</option>
                </select>
              </div>
              <InputField
                label="Meeting Schedule"
                value={clubFormSchedule}
                onChange={(e) => setClubFormSchedule(e.target.value)}
                placeholder="e.g., Every Wednesday, 5 PM"
              />
              <InputField
                label="Venue"
                value={clubFormVenue}
                onChange={(e) => setClubFormVenue(e.target.value)}
                placeholder="e.g., Auditorium / Lab"
              />
              <InputField
                label="Expected Members"
                type="number"
                min={0}
                value={clubFormExpected}
                onChange={(e) => setClubFormExpected(e.target.value)}
                placeholder="0"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#0F172A]">Club Description</label>
              <textarea
                rows={3}
                value={clubFormDesc}
                onChange={(e) => setClubFormDesc(e.target.value)}
                placeholder="Describe your club's purpose and activities"
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="primary">
                {myClubRecord ? 'Save Club Details' : 'Submit Club for Approval'}
              </Button>
            </div>
          </form>
          </section>
        </div>
      )}

      {/* CLUB MEMBERS */}
      {activeTab === 'members' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Club Member Roster</h2>
              <p className="text-xs text-[#64748B]">Live club membership list</p>
            </div>
            <Badge tone="primary">{filteredMembers.length} shown</Badge>
          </div>
          <div className="table-scroll">
            <table className="w-full min-w-[600px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 pr-4">Member</th>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 pl-4 text-right">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#0F172A]">{m.name}</p>
                      <p className="text-xs text-[#64748B]">{m.dept}</p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#1D4ED8]">{m.studentId}</td>
                    <td className="py-3.5 px-4">
                      <Badge tone="navy">{m.role}</Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#64748B]">{m.joined}</td>
                    <td className="py-3.5 pl-4 text-right font-bold text-[#0D9488] tabular-nums">
                      {m.attendance}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CREATE EVENT */}
      {activeTab === 'create-event' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 card-shadow max-w-3xl space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Create Club Event Proposal</h2>
            <p className="text-xs text-[#64748B]">
              Events are submitted with Pending status and become visible for student registration
              once approved by the Administrator.
            </p>
          </div>

          {!eventTargetClub ? (
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-3 text-sm text-amber-900">
              <p className="font-bold">Approved Club Required Before Creating Events</p>
              <p className="text-xs leading-relaxed">
                {myClubRecords.length === 0
                  ? 'Please create your club first so it can be reviewed and approved by the Administrator.'
                  : 'Your club registration is waiting for Administrator approval before you can publish events.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="teal" size="sm" onClick={() => setCreateClubModalOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Create New Club
                </Button>
                <Button variant="outline" size="sm" onClick={() => setActiveTab('my-club')}>
                  Go to My Club
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#0F172A]">
                  Organizing Club<span className="text-red-500 ml-0.5">*</span>
                </label>
                <select
                  value={eventTargetClub.id}
                  onChange={(e) => setSelectedEventClubId(e.target.value)}
                  className="w-full rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] px-3.5 py-2.5 text-sm font-semibold text-[#0F766E] focus:border-[#0D9488] focus:outline-none"
                >
                  {myApprovedClubs.map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.clubName} ({club.category})
                    </option>
                  ))}
                </select>
              </div>
              <InputField
                label="Event Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter event title"
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#0F172A]">
                    Event Group<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <select
                    value={eventGroup}
                    onChange={(e) => {
                      const nextGroup = e.target.value as EventGroup;
                      setEventGroup(nextGroup);
                      if (nextGroup === 'hackathon') setCategory('Hackathon');
                    }}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  >
                    <option value="group_2">Group 2 — Non-CGPA (0 Credits)</option>
                    <option value="group_3">Group 3 — Non-CGPA (0 Credits)</option>
                    <option value="hackathon">Hackathon — Credit-Eligible (Max 10 cr cap)</option>
                  </select>
                </div>

                {eventGroup === 'hackathon' ? (
                  <InputField
                    label={`Hackathon Credits (1–${MAX_HACKATHON_CREDITS})`}
                    type="number"
                    min={1}
                    max={MAX_HACKATHON_CREDITS}
                    value={hackathonCredits}
                    onChange={(e) => setHackathonCredits(e.target.value)}
                    hint={`Students can earn up to ${MAX_HACKATHON_CREDITS} credits total from hackathons.`}
                    required
                  />
                ) : (
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-[#0F172A]">Credits</label>
                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F4F6FA] px-3.5 py-2.5 text-sm font-semibold text-[#64748B]">
                      0 Credits · Non-CGPA Event
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-[#0F172A]">Category</label>
                  <select
                    value={eventGroup === 'hackathon' ? 'Hackathon' : category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    disabled={eventGroup === 'hackathon'}
                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none disabled:bg-[#F4F6FA] disabled:text-[#64748B]"
                  >
                    <option value="Workshop">Workshop</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Cultural Fest">Cultural Fest</option>
                    <option value="Sports Meet">Sports Meet</option>
                    <option value="Competition">Competition</option>
                    <option value="Networking">Networking</option>
                  </select>
                </div>
                <InputField
                  label="Event Date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
                <InputField
                  label="Time Window"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="e.g., 10:00 AM – 01:00 PM"
                  required
                />
                <InputField
                  label="Seat Capacity"
                  type="number"
                  min={1}
                  max={2000}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  required
                />
              </div>
              <InputField
                label="Venue / Room"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Enter room or auditorium"
                required
              />
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#0F172A]">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the event agenda and what students will learn"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
              </div>

              {/* Optional Sub-Events Builder */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                    <Layers className="h-4 w-4 text-[#1D4ED8]" />
                    Sub-Events (Optional)
                  </label>
                  <span className="text-xs text-[#64748B]">{subEventsDraft.length} added</span>
                </div>
                <p className="text-xs text-[#64748B]">
                  Add individual tracks or sub-events (e.g., Event 1, Event 2, Event 3) so students
                  can pick which ones to register for.
                </p>

                {subEventsDraft.length > 0 && (
                  <ul className="space-y-2">
                    {subEventsDraft.map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#0F172A]">{s.name}</span>
                          {s.schedule && (
                            <span className="text-xs text-[#64748B] ml-2">({s.schedule})</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSubEventsDraft((prev) => prev.filter((item) => item.id !== s.id))
                          }
                          className="p-1 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          aria-label={`Remove ${s.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="Sub-event name"
                    className="sm:col-span-5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newSubSchedule}
                    onChange={(e) => setNewSubSchedule(e.target.value)}
                    placeholder="Time / room (optional)"
                    className="sm:col-span-5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    className="sm:col-span-2"
                    onClick={() => {
                      if (!newSubName.trim()) return;
                      setSubEventsDraft((prev) => [
                        ...prev,
                        {
                          id: `sub-${Date.now()}-${prev.length}`,
                          name: newSubName.trim(),
                          schedule: newSubSchedule.trim() || undefined,
                        },
                      ]);
                      setNewSubName('');
                      setNewSubSchedule('');
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => setActiveTab('manage-events')}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  <CalendarPlus className="h-4 w-4" />
                  Submit for Admin Approval
                </Button>
              </div>
            </form>
          )}
        </section>
      )}

      {/* MANAGE EVENTS & REGISTRATIONS */}
      {(activeTab === 'manage-events' || activeTab === 'registrations') && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#0F172A]">
              {activeTab === 'manage-events' ? 'Managed Events' : 'Event Registrations'}
            </h2>
            <Button variant="primary" size="sm" onClick={() => setActiveTab('create-event')}>
              <CalendarPlus className="h-4 w-4" />
              Create Event
            </Button>
          </div>
          {eventsList.length > 0 ? (
            <div className="space-y-4">
              <div className="table-scroll">
                <table className="w-full min-w-[660px] text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-3 pr-4">Event</th>
                      <th className="py-3 px-4">Schedule &amp; Venue</th>
                      <th className="py-3 px-4">Registered</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 pl-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {eventsList.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-[#0F172A]">{ev.title}</p>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <span className="text-xs text-[#64748B]">{ev.category}</span>
                            <Badge tone={getEventGroupMeta(ev.eventGroup).badgeTone}>
                              {ev.isNonCgpa
                                ? `${getEventGroupMeta(ev.eventGroup).shortLabel} · 0 cr`
                                : `Hackathon · ${ev.credits} cr`}
                            </Badge>
                            {ev.subEvents && ev.subEvents.length > 0 && (
                              <Badge tone="teal">{ev.subEvents.length} sub-events</Badge>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475569]">
                          <p>
                            {ev.date} · {ev.time}
                          </p>
                          <p className="text-[#64748B]">{ev.venue}</p>
                        </td>
                        <td className="py-3.5 px-4 font-bold tabular-nums text-[#0F172A]">
                          {ev.registrants.length} / {ev.capacity}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            tone={
                              ev.status === 'approved'
                                ? 'teal'
                                : ev.status === 'rejected'
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {ev.status === 'approved'
                              ? 'Approved'
                              : ev.status === 'rejected'
                                ? 'Rejected'
                                : 'Pending'}
                          </Badge>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingSubEventFor(ev);
                                setModalSubList(ev.subEvents || []);
                                setModalSubName('');
                                setModalSubSchedule('');
                              }}
                            >
                              Sub-Events
                            </Button>
                            <button
                              type="button"
                              onClick={() => setEventToDelete(ev)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              aria-label={`Delete ${ev.title}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {activeTab === 'registrations' && (
                <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                  <h3 className="text-sm font-bold text-[#0F172A]">Registered Students</h3>
                  {eventsList.every((ev) => ev.registrants.length === 0) ? (
                    <p className="text-xs text-[#64748B]">
                      No students have registered for your approved events yet.
                    </p>
                  ) : (
                    eventsList
                      .filter((ev) => ev.registrants.length > 0)
                      .map((ev) => (
                        <div
                          key={ev.id}
                          className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2"
                        >
                          <p className="text-sm font-bold text-[#0F172A]">
                            {ev.title} ({ev.registrants.length} registered)
                          </p>
                          <ul className="divide-y divide-[#E2E8F0] text-xs">
                            {ev.registrants.map((r) => (
                              <li key={r.userId} className="py-2.5 space-y-1.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-[#0F172A]">
                                    {r.fullName}{' '}
                                    {(r.registrationNumber || r.collegeId || r.studentId) && (
                                      <span className="font-mono text-[#1D4ED8]">
                                        ({r.registrationNumber || r.collegeId || r.studentId})
                                      </span>
                                    )}
                                  </span>
                                  <span className="text-[#64748B]">{r.email}</span>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#64748B]">
                                  {r.department && <span>Dept: {r.department}</span>}
                                  {r.collegeName && <span>· {r.collegeName}</span>}
                                </div>
                                {r.selectedSubEvents && r.selectedSubEvents.length > 0 && (
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {r.selectedSubEvents.map((se) => (
                                      <Badge key={se} tone="teal">
                                        {se}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 rounded-xl bg-[#F8FAFC] border border-dashed border-[#CBD5E1] text-center text-sm text-[#64748B]">
              No event proposals submitted yet.
            </div>
          )}
        </section>
      )}

      {/* QR ATTENDANCE */}
      {activeTab === 'qr-attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow text-center space-y-5">
            <div>
              <Badge tone={qrActive ? 'teal' : 'neutral'}>
                {qrActive ? 'Session Open' : 'Session Paused'}
              </Badge>
              <h2 className="text-lg font-bold text-[#0F172A] mt-2">
                Event QR Check-In Pass
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                {eventsList[0]?.title || myClub?.name || 'Create an event to generate a session'}
              </p>
            </div>
            {/* Crisp geometric QR SVG placeholder */}
            <div className="mx-auto w-full max-w-[208px] aspect-square p-4 rounded-2xl bg-[#F8FAFC] border-2 border-dashed border-[#CBD5E1] flex items-center justify-center">
              <QrCode className={`w-full h-full max-w-[144px] ${qrActive ? 'text-[#0F1F3D]' : 'text-slate-300'}`} />
            </div>
            <p className="text-xs font-mono text-[#64748B]">No active check-in session</p>
            <div className="flex justify-center gap-2.5">
              <Button
                variant={qrActive ? 'outline' : 'teal'}
                size="sm"
                onClick={() => setQrActive((p) => !p)}
              >
                {qrActive ? 'Pause Check-in' : 'Resume Check-in'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!qrActive}
                onClick={() => {
                  setCheckedInCount((c) => c + 1);
                  addToast('Check-in recorded', 'Attendance counter incremented.', 'success');
                }}
              >
                Log Check-in
              </Button>
            </div>
          </section>

          <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-5">
            <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">Live Check-in Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1]">
                <p className="text-xs font-semibold text-[#0F766E]">Checked In</p>
                <p className="text-2xl font-extrabold text-[#0D9488] mt-1 tabular-nums">
                  {checkedInCount}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE]">
                <p className="text-xs font-semibold text-[#1D4ED8]">Registered</p>
                <p className="text-2xl font-extrabold text-[#1D4ED8] mt-1 tabular-nums">
                  {eventsList[0]?.registrants.length ?? 0}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs font-semibold text-[#64748B]">Method</p>
                <p className="text-base font-bold text-[#0F172A] mt-2">QR + Manual</p>
              </div>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Once backend APIs are connected, live WebSocket check-in counts and camera scanner
              integration will plug directly into this module.
            </p>
          </section>
        </div>
      )}

      {/* ATTENDANCE HISTORY */}
      {activeTab === 'attendance-history' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <h2 className="text-lg font-bold text-[#0F172A]">Attendance History</h2>
          <div className="table-scroll">
            <table className="w-full min-w-[600px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Check-In</th>
                  <th className="py-3 pl-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {INITIAL_ATTENDANCE.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3.5 pr-4 font-semibold text-[#0F172A]">{r.studentName}</td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">
                      {r.eventTitle} · {r.date}
                    </td>
                    <td className="py-3.5 px-4 text-xs tabular-nums">{r.checkInTime}</td>
                    <td className="py-3.5 pl-4 text-right">
                      <Badge
                        tone={r.status === 'present' ? 'teal' : r.status === 'late' ? 'warning' : 'danger'}
                      >
                        {r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* CREDIT INFORMATION */}
      {activeTab === 'credit-info' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Academic Credit Framework</h2>
            <p className="text-xs text-[#64748B]">
              Read-only reference configured by university Administrators ({creditProgram.courseName})
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs font-semibold text-[#64748B]">Total Required</p>
              <p className="text-2xl font-extrabold text-[#0F1F3D] mt-1 tabular-nums">
                {creditSummary.totalRequiredCredits} cr
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1]">
              <p className="text-xs font-semibold text-[#0F766E]">Semesters Configured</p>
              <p className="text-2xl font-extrabold text-[#0D9488] mt-1 tabular-nums">
                {creditSummary.semesters.length}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE]">
              <p className="text-xs font-semibold text-[#1D4ED8]">Academic Year</p>
              <p className="text-2xl font-extrabold text-[#1D4ED8] mt-1">
                {creditProgram.academicYear}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* REPORTS */}
      {activeTab === 'reports' && (
        <AnalyticsBarChart
          title="Club Attendance & Engagement Report"
          subtitle="Six-month summary (demo data)"
          primaryLabel="Check-Ins"
          data={MONTHLY_PARTICIPATION_SERIES.map((p) => ({
            label: p.label,
            primary: Math.round(p.registrations * 0.14),
          }))}
          primaryColorClass="bg-[#0D9488]"
        />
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
          <section className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 text-center text-sm text-[#64748B]">
            No notifications yet.
          </section>
        )
      )}

      {/* PROFILE */}
      {activeTab === 'profile' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow max-w-2xl space-y-5">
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
              <p className="text-xs text-[#64748B]">Department</p>
              <p className="font-semibold text-[#0F172A] mt-0.5">{user.department}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <p className="text-xs text-[#64748B]">Assigned Club</p>
              <p className="font-semibold text-[#0F172A] mt-0.5">
                {myClub?.name || user.clubName || 'Not assigned'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#0F766E] bg-[#F0FDFA] border border-[#CCFBF1] rounded-xl p-3">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Verified Club Coordinator profile
          </div>
        </section>
      )}

      <ConfirmDialog
        isOpen={Boolean(eventToDelete)}
        onClose={() => setEventToDelete(null)}
        onConfirm={() => {
          if (!eventToDelete) return;
          removeEventProposal(eventToDelete.id);
          setEventToDelete(null);
        }}
        title="Delete event proposal?"
        description={`Remove "${eventToDelete?.title}" from your club events list?`}
        confirmLabel="Delete Event"
        tone="danger"
      />

      <Modal
        isOpen={Boolean(editingSubEventFor)}
        onClose={() => setEditingSubEventFor(null)}
        title={`Sub-Events — ${editingSubEventFor?.title || ''}`}
        subtitle="Students can choose from these sub-events during registration"
      >
        <div className="space-y-4">
          {modalSubList.length > 0 ? (
            <ul className="space-y-2">
              {modalSubList.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm"
                >
                  <div>
                    <span className="font-semibold text-[#0F172A]">{s.name}</span>
                    {s.schedule && (
                      <span className="text-xs text-[#64748B] ml-2">({s.schedule})</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setModalSubList((prev) => prev.filter((item) => item.id !== s.id))
                    }
                    className="p-1 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#64748B]">No sub-events added yet.</p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-[#E2E8F0]">
            <input
              type="text"
              value={modalSubName}
              onChange={(e) => setModalSubName(e.target.value)}
              placeholder="Sub-event name"
              className="sm:col-span-5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
            <input
              type="text"
              value={modalSubSchedule}
              onChange={(e) => setModalSubSchedule(e.target.value)}
              placeholder="Time / room (optional)"
              className="sm:col-span-5 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
            <Button
              variant="secondary"
              size="sm"
              className="sm:col-span-2"
              onClick={() => {
                if (!modalSubName.trim()) return;
                setModalSubList((prev) => [
                  ...prev,
                  {
                    id: `sub-${Date.now()}-${prev.length}`,
                    name: modalSubName.trim(),
                    schedule: modalSubSchedule.trim() || undefined,
                  },
                ]);
                setModalSubName('');
                setModalSubSchedule('');
              }}
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <Button variant="outline" onClick={() => setEditingSubEventFor(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!editingSubEventFor) return;
                saveEventSubEvents(editingSubEventFor.id, modalSubList);
                setEditingSubEventFor(null);
              }}
            >
              Save Sub-Events
            </Button>
          </div>
        </div>
      </Modal>
      <Modal
        isOpen={createClubModalOpen}
        onClose={() => setCreateClubModalOpen(false)}
        title="Register New Club"
        subtitle="Submitted clubs remain pending until approved by the Administrator"
      >
        <form onSubmit={handleCreateNewClub} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Club Name"
              value={newClubName}
              onChange={(e) => setNewClubName(e.target.value)}
              placeholder="Enter new club name"
              required
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#0F172A]">Category</label>
              <select
                value={newClubCategory}
                onChange={(e) => setNewClubCategory(e.target.value as ClubCategory)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="Technology">Technology</option>
                <option value="Robotics & AI">Robotics &amp; AI</option>
                <option value="Cultural">Cultural</option>
                <option value="Sports">Sports</option>
                <option value="Literary">Literary</option>
                <option value="Community Service">Community Service</option>
                <option value="Photography & Media">Photography &amp; Media</option>
              </select>
            </div>
            <InputField
              label="Meeting Schedule"
              value={newClubSchedule}
              onChange={(e) => setNewClubSchedule(e.target.value)}
              placeholder="e.g., Every Friday, 4 PM"
            />
            <InputField
              label="Venue"
              value={newClubVenue}
              onChange={(e) => setNewClubVenue(e.target.value)}
              placeholder="e.g., Seminar Hall"
            />
            <InputField
              label="Expected Members"
              type="number"
              min={0}
              value={newClubExpected}
              onChange={(e) => setNewClubExpected(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#0F172A]">Club Description</label>
            <textarea
              rows={3}
              value={newClubDesc}
              onChange={(e) => setNewClubDesc(e.target.value)}
              placeholder="Describe the club's purpose and planned events"
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            <Button variant="outline" onClick={() => setCreateClubModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal">
              <Plus className="h-4 w-4" />
              Submit Club for Approval
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
