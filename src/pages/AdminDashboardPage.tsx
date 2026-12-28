import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  QrCode,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sliders,
  TicketCheck,
  Trash2,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { PortalSessionControls, UserAccount } from '../types';
import { DashboardLayout, SidebarItem } from '../layouts/DashboardLayout';
import {
  deleteUserAccount,
  getPortalControls,
  listManagedAccounts,
  savePortalControls,
  toggleUserAccountStatus,
} from '../services/authService';
import {
  AppNotification,
  INITIAL_ATTENDANCE,
  INITIAL_NOTIFICATIONS,
  MONTHLY_PARTICIPATION_SERIES,
} from '../services/dashboardData';
import { ClubApprovalStatus, RegisteredClubRecord } from '../services/clubService';
import {
  EventApprovalStatus,
  RegisteredEventRecord,
  getEventGroupMeta,
} from '../services/eventService';
import { useApp } from '../services/AppContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { StatCard } from '../components/ui/StatCard';
import { AnalyticsBarChart } from '../components/ui/AnalyticsBarChart';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { AdminCreditManager } from '../components/credits/AdminCreditManager';
import { InputField } from '../components/ui/InputField';

export function AdminDashboardPage() {
  const {
    user,
    signOut,
    creditSummary,
    registeredClubs,
    refreshClubs,
    reviewClubRegistration,
    removeClubRecord,
    registeredEvents,
    refreshEvents,
    reviewEventProposal,
    removeEventProposal,
    addToast,
  } = useApp();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [approvalFilter, setApprovalFilter] = useState<'all' | ClubApprovalStatus>('all');
  const [eventFilter, setEventFilter] = useState<'all' | EventApprovalStatus>('all');
  const [selectedClubRecord, setSelectedClubRecord] = useState<RegisteredClubRecord | null>(null);
  const [selectedEventRecord, setSelectedEventRecord] = useState<RegisteredEventRecord | null>(
    null
  );
  const [pendingEventAction, setPendingEventAction] = useState<{
    id: string;
    title: string;
    action: 'approved' | 'rejected';
  } | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS.admin
  );
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    name: string;
    action: 'approved' | 'rejected';
  } | null>(null);
  const [institutionEmail, setInstitutionEmail] = useState('');
  const [autoApproveVenues, setAutoApproveVenues] = useState(false);

  // Live session & account governance state (Admin controls Student & Coordinator portals)
  const [managedAccounts, setManagedAccounts] = useState<UserAccount[]>(() => listManagedAccounts());
  const [portalControls, setPortalControls] = useState<PortalSessionControls>(() =>
    getPortalControls()
  );
  const [accountToDelete, setAccountToDelete] = useState<UserAccount | null>(null);

  const studentAccounts = useMemo(
    () => managedAccounts.filter((u) => u.role === 'student'),
    [managedAccounts]
  );
  const coordinatorAccounts = useMemo(
    () => managedAccounts.filter((u) => u.role === 'coordinator'),
    [managedAccounts]
  );

  const approvedClubRecords = useMemo(
    () => registeredClubs.filter((c) => c.status === 'approved'),
    [registeredClubs]
  );
  const pendingClubRecords = useMemo(
    () => registeredClubs.filter((c) => c.status === 'pending'),
    [registeredClubs]
  );
  const rejectedClubRecords = useMemo(
    () => registeredClubs.filter((c) => c.status === 'rejected'),
    [registeredClubs]
  );
  const pendingApprovalsCount = pendingClubRecords.length;
  const approvedEventRecords = useMemo(
    () => registeredEvents.filter((e) => e.status === 'approved'),
    [registeredEvents]
  );
  const pendingEventRecords = useMemo(
    () => registeredEvents.filter((e) => e.status === 'pending'),
    [registeredEvents]
  );
  const rejectedEventRecords = useMemo(
    () => registeredEvents.filter((e) => e.status === 'rejected'),
    [registeredEvents]
  );
  const totalRegistrations = useMemo(
    () => registeredEvents.reduce((sum, e) => sum + e.registrants.length, 0),
    [registeredEvents]
  );

  const refreshAccounts = () => {
    setManagedAccounts(listManagedAccounts());
    setPortalControls(getPortalControls());
    refreshClubs();
    refreshEvents();
    addToast('Dashboard refreshed', 'Synced latest accounts, clubs, and events.', 'info');
  };

  const toggleControl = (key: keyof Omit<PortalSessionControls, 'updatedAt'>) => {
    const next = savePortalControls({ ...portalControls, [key]: !portalControls[key] });
    setPortalControls(next);
    const labelMap: Record<typeof key, string> = {
      studentLoginEnabled: 'Student Portal login',
      coordinatorLoginEnabled: 'Club Coordinator Portal login',
      studentRegistrationEnabled: 'Student registration',
      coordinatorRegistrationEnabled: 'Coordinator registration',
    };
    addToast(
      next[key] ? 'Portal enabled' : 'Portal paused',
      `${labelMap[key]} is now ${next[key] ? 'open' : 'paused'}.`,
      next[key] ? 'success' : 'warning'
    );
  };

  const handleToggleAccountStatus = (account: UserAccount) => {
    const result = toggleUserAccountStatus(account.id);
    if (!result.ok) {
      addToast('Update failed', result.error, 'warning');
      return;
    }
    setManagedAccounts(result.users);
    addToast(
      result.updated.status === 'suspended' ? 'Account suspended' : 'Account reactivated',
      `${account.fullName} (${account.email}) is now ${result.updated.status}.`,
      result.updated.status === 'suspended' ? 'warning' : 'success'
    );
  };

  const handleDeleteAccount = () => {
    if (!accountToDelete) return;
    const result = deleteUserAccount(accountToDelete.id);
    if (!result.ok) {
      addToast('Delete failed', result.error, 'warning');
      setAccountToDelete(null);
      return;
    }
    setManagedAccounts(result.users);
    addToast('Account removed', `${accountToDelete.fullName} was deleted.`, 'info');
    setAccountToDelete(null);
  };

  const sidebarItems: SidebarItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sessions', label: 'Session Controls', icon: Sliders },
    {
      id: 'students',
      label: 'Student Management',
      icon: Users,
      badge: studentAccounts.length || undefined,
    },
    { id: 'clubs', label: 'Club Management', icon: Building2 },
    {
      id: 'coordinators',
      label: 'Coordinator Management',
      icon: UserCheck,
      badge: coordinatorAccounts.length || undefined,
    },
    {
      id: 'approvals',
      label: 'Club Approval',
      icon: FileCheck2,
      badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
    },
    { id: 'events', label: 'Event Management', icon: CalendarDays },
    { id: 'registrations', label: 'Event Registrations', icon: TicketCheck },
    { id: 'attendance', label: 'Attendance Management', icon: QrCode },
    { id: 'credits', label: 'Credit Management', icon: GraduationCap },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: notifications.filter((n) => !n.read).length || undefined,
    },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#E2E8F0] p-8 sm:p-10 text-center card-shadow space-y-5">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-[#0F1F3D]/8 flex items-center justify-center">
            <Lock className="h-6 w-6 text-[#0F1F3D]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[#0F172A]">Administrator Access Required</h1>
            <p className="text-sm text-[#64748B]">
              Sign in with an authorized Administrator account to manage clubs, approvals, events,
              and course credit requirements.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/admin/login">
              <Button variant="navy" size="lg">
                Sign In as Admin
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

  const handleLogout = () => {
    signOut();
    navigate('/');
  };

  const applyApprovalDecision = () => {
    if (!pendingAction) return;
    const result = reviewClubRegistration(pendingAction.id, pendingAction.action);
    if (!result.ok) {
      addToast('Action failed', result.error, 'warning');
    }
    setPendingAction(null);
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredStudents = studentAccounts.filter(
    (s) =>
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.studentId || '').toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q)
  );
  const filteredCoordinators = coordinatorAccounts.filter(
    (c) =>
      !q ||
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      (c.clubName || '').toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q)
  );
  const filteredApprovedClubs = approvedClubRecords.filter(
    (c) =>
      !q ||
      c.clubName.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q) ||
      c.coordinatorName.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q)
  );
  const filteredApprovals = registeredClubs.filter((c) => {
    if (approvalFilter !== 'all' && c.status !== approvalFilter) return false;
    if (!q) return true;
    return (
      c.clubName.toLowerCase().includes(q) ||
      c.coordinatorName.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q)
    );
  });
  const filteredEvents = registeredEvents.filter((e) => {
    if (eventFilter !== 'all' && e.status !== eventFilter) return false;
    if (!q) return true;
    return (
      e.title.toLowerCase().includes(q) ||
      e.clubName.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q)
    );
  });

  const applyEventDecision = () => {
    if (!pendingEventAction) return;
    const res = reviewEventProposal(pendingEventAction.id, pendingEventAction.action);
    if (!res.ok) addToast('Action failed', res.error, 'warning');
    setPendingEventAction(null);
  };

  const activeTitle = sidebarItems.find((i) => i.id === activeTab)?.label ?? 'Dashboard';

  return (
    <DashboardLayout
      user={user}
      roleAccentLabel="Admin Workspace"
      items={sidebarItems}
      activeItem={activeTab}
      onSelectItem={setActiveTab}
      pageTitle={activeTitle}
      pageSubtitle="Campus-wide governance, club approvals, analytics, and academic credit administration"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={notifications}
      onMarkAllNotificationsRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      }
      onMarkNotificationRead={(id) =>
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
      }
      onLogout={handleLogout}
      headerActions={
        <Badge tone="navy" className="hidden xl:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
          Admin Portal
        </Badge>
      }
    >
      {/* DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            <StatCard
              label="Total Students"
              value={studentAccounts.length}
              subtext={`${studentAccounts.filter((s) => (s.status ?? 'active') === 'active').length} active accounts`}
              icon={<Users className="h-5 w-5" />}
              badgeText={portalControls.studentLoginEnabled ? 'Portal Open' : 'Paused'}
              badgeTone={portalControls.studentLoginEnabled ? 'teal' : 'warning'}
            />
            <StatCard
              label="Total Registered Clubs"
              value={registeredClubs.length}
              subtext={`${approvedClubRecords.length} approved · ${rejectedClubRecords.length} rejected`}
              icon={<Building2 className="h-5 w-5" />}
              iconBg="bg-[#F0FDFA] text-[#0D9488] border-[#CCFBF1]"
              badgeText={`${approvedClubRecords.length} Approved`}
              badgeTone={approvedClubRecords.length > 0 ? 'teal' : 'neutral'}
            />
            <StatCard
              label="Club Coordinators"
              value={coordinatorAccounts.length}
              subtext={`${coordinatorAccounts.filter((c) => (c.status ?? 'active') === 'active').length} active accounts`}
              icon={<UserCheck className="h-5 w-5" />}
              iconBg="bg-[#0F1F3D]/8 text-[#0F1F3D] border-[#0F1F3D]/15"
              badgeText={portalControls.coordinatorLoginEnabled ? 'Portal Open' : 'Paused'}
              badgeTone={portalControls.coordinatorLoginEnabled ? 'navy' : 'warning'}
            />
            <StatCard
              label="Total Events"
              value={registeredEvents.length}
              subtext={`${approvedEventRecords.length} approved · ${pendingEventRecords.length} pending`}
              icon={<CalendarDays className="h-5 w-5" />}
              badgeText={`${pendingEventRecords.length} Pending`}
              badgeTone={pendingEventRecords.length > 0 ? 'warning' : 'teal'}
            />
            <StatCard
              label="Event Registrations"
              value={totalRegistrations}
              subtext="Across all upcoming events"
              icon={<TicketCheck className="h-5 w-5" />}
              iconBg="bg-[#F0FDFA] text-[#0D9488] border-[#CCFBF1]"
              badgeText="Calculated"
              badgeTone="teal"
            />
            <StatCard
              label="Pending Club Approvals"
              value={pendingApprovalsCount}
              subtext="Awaiting admin review"
              icon={<FileCheck2 className="h-5 w-5" />}
              iconBg="bg-amber-50 text-amber-700 border-amber-200"
              badgeText={pendingApprovalsCount > 0 ? 'Action needed' : 'Clear'}
              badgeTone={pendingApprovalsCount > 0 ? 'warning' : 'teal'}
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7">
              <AnalyticsBarChart
                title="Event & Participation Analytics"
                subtitle="Monthly student registrations across campus clubs"
                primaryLabel="Registrations"
                secondaryLabel="Events"
                data={MONTHLY_PARTICIPATION_SERIES.map((p) => ({
                  label: p.label,
                  primary: p.registrations,
                  secondary: p.events,
                }))}
              />
            </div>

            <section className="xl:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Pending Approvals
                  </h3>
                  <p className="text-xs text-[#64748B]">Quick review queue</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('approvals')}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <div className="space-y-2.5 flex-1">
                {pendingClubRecords.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {item.clubName}
                      </p>
                      <p className="text-xs text-[#64748B] truncate">
                        {item.coordinatorName} · {item.submittedDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          setPendingAction({
                            id: item.id,
                            name: item.clubName,
                            action: 'rejected',
                          })
                        }
                      >
                        Reject
                      </Button>
                      <Button
                        variant="teal"
                        size="sm"
                        onClick={() =>
                          setPendingAction({
                            id: item.id,
                            name: item.clubName,
                            action: 'approved',
                          })
                        }
                      >
                        Approve
                      </Button>
                    </div>
                  </div>
                ))}
                {pendingApprovalsCount === 0 && (
                  <EmptyState
                    icon={<CheckCircle2 className="h-5 w-5 text-[#0D9488]" />}
                    title="Queue is clear"
                    description="All registered club proposals have been reviewed."
                  />
                )}
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">
                    Approved Club Details
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Only clubs approved by the Admin appear in this section
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('clubs')}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Manage all ({approvedClubRecords.length})
                </button>
              </div>
              <div className="space-y-3">
                {approvedClubRecords.length > 0 ? (
                  approvedClubRecords.slice(0, 5).map((club) => (
                    <div
                      key={club.id}
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#0F172A] truncate">
                            {club.clubName}
                          </span>
                          <Badge tone="teal">Approved</Badge>
                          <Badge tone="navy">{club.category}</Badge>
                        </div>
                        <p className="text-xs text-[#64748B] truncate">
                          Coordinator: <strong className="text-[#0F172A]">{club.coordinatorName}</strong>{' '}
                          ({club.coordinatorEmail}) · {club.department}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Venue: {club.venue} · Schedule: {club.meetingSchedule} · Est.{' '}
                          {club.expectedMembers} members
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedClubRecord(club)}
                        className="shrink-0"
                      >
                        View Details
                      </Button>
                    </div>
                  ))
                ) : (
                  <EmptyState
                    icon={<Building2 className="h-5 w-5" />}
                    title="No approved clubs yet"
                    description="Approve a registered club under Club Approval to display its full details here."
                  />
                )}
              </div>
            </section>

            <section className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">Credit Target Live</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('credits')}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  Configure
                </button>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-[10px] font-bold uppercase text-[#64748B]">Total</p>
                  <p className="text-lg font-extrabold text-[#0F1F3D] tabular-nums">
                    {creditSummary.totalRequiredCredits}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1]">
                  <p className="text-[10px] font-bold uppercase text-[#0F766E]">Earned</p>
                  <p className="text-lg font-extrabold text-[#0D9488] tabular-nums">
                    {creditSummary.earnedCredits}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE]">
                  <p className="text-[10px] font-bold uppercase text-[#1D4ED8]">Left</p>
                  <p className="text-lg font-extrabold text-[#1D4ED8] tabular-nums">
                    {creditSummary.remainingCredits}
                  </p>
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#64748B]">Completion</span>
                  <span className="text-[#0D9488] tabular-nums">
                    {creditSummary.progressPercent}%
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0D9488]"
                    style={{ width: `${creditSummary.progressPercent}%` }}
                  />
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* SESSION CONTROLS */}
      {activeTab === 'sessions' && (
        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">
                  Student &amp; Club Coordinator Session Controls
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Enable or pause portal sign-ins and new registrations in real time across the app
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={refreshAccounts}>
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  {
                    key: 'studentLoginEnabled',
                    title: 'Student Portal Login',
                    desc: 'Allow students to sign in and maintain active sessions.',
                  },
                  {
                    key: 'coordinatorLoginEnabled',
                    title: 'Club Coordinator Portal Login',
                    desc: 'Allow club coordinators to sign in and manage events.',
                  },
                  {
                    key: 'studentRegistrationEnabled',
                    title: 'Student Public Registration',
                    desc: 'Allow new students to create accounts on /register.',
                  },
                  {
                    key: 'coordinatorRegistrationEnabled',
                    title: 'Coordinator Public Registration',
                    desc: 'Allow new club coordinators to register on /register.',
                  },
                ] as const
              ).map((item) => {
                const enabled = portalControls[item.key];
                return (
                  <div
                    key={item.key}
                    className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#0F172A]">{item.title}</h3>
                        <Badge tone={enabled ? 'teal' : 'warning'}>
                          {enabled ? 'Enabled' : 'Paused'}
                        </Badge>
                      </div>
                      <p className="text-xs text-[#64748B] mt-1">{item.desc}</p>
                    </div>
                    <Button
                      variant={enabled ? 'outline' : 'teal'}
                      size="sm"
                      className="self-start sm:self-center shrink-0"
                      onClick={() => toggleControl(item.key)}
                    >
                      {enabled ? 'Pause' : 'Enable'}
                    </Button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
            <h3 className="text-base font-bold text-[#0F172A]">Active Portal Account Summary</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs font-semibold text-[#64748B]">Students Registered</p>
                <p className="text-2xl font-extrabold text-[#0F1F3D] mt-1 tabular-nums">
                  {studentAccounts.length}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs font-semibold text-[#64748B]">Coordinators Registered</p>
                <p className="text-2xl font-extrabold text-[#1D4ED8] mt-1 tabular-nums">
                  {coordinatorAccounts.length}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <p className="text-xs font-semibold text-amber-800">Suspended Accounts</p>
                <p className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
                  {managedAccounts.filter((u) => u.status === 'suspended').length}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* STUDENT MANAGEMENT */}
      {activeTab === 'students' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Student Accounts &amp; Sessions</h2>
              <p className="text-xs text-[#64748B]">
                Live registered student accounts — suspend, reactivate, or remove access
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="neutral">{filteredStudents.length} students</Badge>
              <Button variant="outline" size="sm" onClick={refreshAccounts}>
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>
          </div>
          {filteredStudents.length > 0 ? (
            <div className="table-scroll">
              <table className="w-full min-w-[680px] text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 pr-4">Student</th>
                    <th className="py-3 px-4">College Name</th>
                    <th className="py-3 px-4">College ID</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Session Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredStudents.map((s) => {
                    const isSuspended = s.status === 'suspended';
                    return (
                      <tr key={s.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-[#0F172A]">{s.fullName}</p>
                          <p className="text-xs text-[#64748B]">{s.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475569]">
                          {s.collegeName || '—'}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#1D4ED8]">
                          {s.collegeId || s.studentId || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475569]">
                          {s.department}
                          {s.yearOfStudy ? ` · ${s.yearOfStudy}` : ''}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge tone={isSuspended ? 'danger' : 'teal'}>
                            {isSuspended ? 'Suspended' : 'Active'}
                          </Badge>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant={isSuspended ? 'teal' : 'outline'}
                              size="sm"
                              onClick={() => handleToggleAccountStatus(s)}
                            >
                              {isSuspended ? 'Activate' : 'Suspend'}
                            </Button>
                            <button
                              type="button"
                              onClick={() => setAccountToDelete(s)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              aria-label={`Remove ${s.fullName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="No student accounts registered yet"
              description="Students who register on /register will appear here for session control."
            />
          )}
        </section>
      )}

      {/* CLUB MANAGEMENT (Approved Clubs Only) */}
      {activeTab === 'clubs' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">Approved Campus Clubs</h2>
              <p className="text-xs text-[#64748B]">
                Full details of clubs approved by the Administrator
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="teal">{filteredApprovedClubs.length} approved</Badge>
              <Button variant="outline" size="sm" onClick={refreshAccounts}>
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>
          </div>
          {filteredApprovedClubs.length > 0 ? (
            <div className="table-scroll">
              <table className="w-full min-w-[720px] text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 pr-4">Club</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Coordinator</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4 text-center">Est. Members</th>
                    <th className="py-3 pl-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredApprovedClubs.map((club) => (
                    <tr key={club.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#0F172A]">{club.clubName}</p>
                        <p className="text-xs text-[#64748B]">{club.venue}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge tone="navy">{club.category}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        <p className="font-semibold text-[#0F172A]">{club.coordinatorName}</p>
                        <p className="text-[#64748B]">{club.coordinatorEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569]">{club.department}</td>
                      <td className="py-3.5 px-4 text-center font-bold tabular-nums">
                        {club.expectedMembers}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedClubRecord(club)}
                          >
                            Details
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() =>
                              setPendingAction({
                                id: club.id,
                                name: club.clubName,
                                action: 'rejected',
                              })
                            }
                          >
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<Building2 className="h-5 w-5" />}
              title="No approved clubs yet"
              description="Once you approve a registered club in Club Approval, its full details will appear here."
            />
          )}
        </section>
      )}

      {/* COORDINATOR MANAGEMENT */}
      {activeTab === 'coordinators' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">
                Club Coordinator Accounts &amp; Sessions
              </h2>
              <p className="text-xs text-[#64748B]">
                Live registered coordinator accounts — suspend, reactivate, or remove access
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="neutral">{filteredCoordinators.length} coordinators</Badge>
              <Button variant="outline" size="sm" onClick={refreshAccounts}>
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>
          </div>
          {filteredCoordinators.length > 0 ? (
            <div className="table-scroll">
              <table className="w-full min-w-[680px] text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3 pr-4">Coordinator</th>
                    <th className="py-3 px-4">Assigned Club</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Session Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {filteredCoordinators.map((co) => {
                    const isSuspended = co.status === 'suspended';
                    return (
                      <tr key={co.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-[#0F172A]">{co.fullName}</p>
                          <p className="text-xs text-[#64748B]">{co.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#475569]">
                          {co.clubName || 'Unassigned'}
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#64748B]">{co.department}</td>
                        <td className="py-3.5 px-4">
                          <Badge tone={isSuspended ? 'danger' : 'teal'}>
                            {isSuspended ? 'Suspended' : 'Active'}
                          </Badge>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant={isSuspended ? 'teal' : 'outline'}
                              size="sm"
                              onClick={() => handleToggleAccountStatus(co)}
                            >
                              {isSuspended ? 'Activate' : 'Suspend'}
                            </Button>
                            <button
                              type="button"
                              onClick={() => setAccountToDelete(co)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              aria-label={`Remove ${co.fullName}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<UserCheck className="h-5 w-5" />}
              title="No club coordinator accounts registered yet"
              description="Coordinators who register on /register will appear here for session control."
            />
          )}
        </section>
      )}

      {/* CLUB APPROVAL */}
      {activeTab === 'approvals' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 card-shadow flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${registeredClubs.length})` },
                  { id: 'pending', label: `Pending (${pendingClubRecords.length})` },
                  { id: 'approved', label: `Approved (${approvedClubRecords.length})` },
                  { id: 'rejected', label: `Rejected (${rejectedClubRecords.length})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setApprovalFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    approvalFilter === pill.id
                      ? 'bg-[#0F1F3D] text-white border-[#0F1F3D]'
                      : 'bg-[#F4F6FA] text-[#64748B] border-transparent hover:text-[#0F1F3D]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={refreshAccounts}>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </Button>
          </div>

          {filteredApprovals.length > 0 ? (
            <div className="space-y-4">
              {filteredApprovals.map((item) => (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0F172A]">{item.clubName}</h3>
                      <Badge
                        tone={
                          item.status === 'approved'
                            ? 'teal'
                            : item.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {item.status.toUpperCase()}
                      </Badge>
                      <Badge tone="navy">{item.category}</Badge>
                    </div>
                    <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
                    <p className="text-xs text-[#64748B]">
                      Coordinator:{' '}
                      <strong className="text-[#0F172A]">{item.coordinatorName}</strong> (
                      {item.coordinatorEmail}) · {item.department} · Submitted {item.submittedDate}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status === 'approved' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedClubRecord(item)}
                      >
                        View Details
                      </Button>
                    )}
                    {item.status !== 'rejected' && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          setPendingAction({ id: item.id, name: item.clubName, action: 'rejected' })
                        }
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </Button>
                    )}
                    {item.status !== 'approved' && (
                      <Button
                        variant="teal"
                        size="sm"
                        onClick={() =>
                          setPendingAction({ id: item.id, name: item.clubName, action: 'approved' })
                        }
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() => removeClubRecord(item.id)}
                      className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      aria-label={`Delete ${item.clubName}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<FileCheck2 className="h-5 w-5" />}
              title="No matching club registrations"
              description="When a Club Coordinator registers with their club name or submits a club proposal, it appears here for your Approve/Reject decision."
            />
          )}
        </div>
      )}

      {/* EVENT MANAGEMENT & APPROVAL */}
      {(activeTab === 'events' || activeTab === 'registrations') && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 card-shadow flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${registeredEvents.length})` },
                  { id: 'pending', label: `Pending (${pendingEventRecords.length})` },
                  { id: 'approved', label: `Approved (${approvedEventRecords.length})` },
                  { id: 'rejected', label: `Rejected (${rejectedEventRecords.length})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setEventFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                    eventFilter === pill.id
                      ? 'bg-[#0F1F3D] text-white border-[#0F1F3D]'
                      : 'bg-[#F4F6FA] text-[#64748B] border-transparent hover:text-[#0F1F3D]'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="primary">{totalRegistrations} total registrations</Badge>
              <Button variant="outline" size="sm" onClick={refreshAccounts}>
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </Button>
            </div>
          </div>

          {filteredEvents.length > 0 ? (
            <div className="space-y-4">
              {filteredEvents.map((ev) => {
                const pct = Math.min(100, Math.round((ev.registrants.length / ev.capacity) * 100));
                return (
                  <article
                    key={ev.id}
                    className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#0F172A]">{ev.title}</h3>
                        <Badge
                          tone={
                            ev.status === 'approved'
                              ? 'teal'
                              : ev.status === 'rejected'
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {ev.status.toUpperCase()}
                        </Badge>
                        <Badge tone={getEventGroupMeta(ev.eventGroup).badgeTone}>
                          {ev.isNonCgpa
                            ? `${getEventGroupMeta(ev.eventGroup).shortLabel} · 0 cr`
                            : `Hackathon · ${ev.credits} cr`}
                        </Badge>
                        {ev.subEvents && ev.subEvents.length > 0 && (
                          <Badge tone="teal">{ev.subEvents.length} sub-events</Badge>
                        )}
                        <Badge tone="navy">{ev.category}</Badge>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        Club: <strong className="text-[#0F172A]">{ev.clubName}</strong> · {ev.date}{' '}
                        · {ev.time} · {ev.venue}
                      </p>
                      <div className="flex items-center gap-3 pt-1">
                        <span className="text-xs font-semibold text-[#0F172A] tabular-nums">
                          {ev.registrants.length} / {ev.capacity} registered ({pct}%)
                        </span>
                        <div className="h-1.5 w-32 rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#1D4ED8]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedEventRecord(ev)}
                      >
                        Details ({ev.registrants.length})
                      </Button>
                      {ev.status !== 'rejected' && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() =>
                            setPendingEventAction({
                              id: ev.id,
                              title: ev.title,
                              action: 'rejected',
                            })
                          }
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </Button>
                      )}
                      {ev.status !== 'approved' && (
                        <Button
                          variant="teal"
                          size="sm"
                          onClick={() =>
                            setPendingEventAction({
                              id: ev.id,
                              title: ev.title,
                              action: 'approved',
                            })
                          }
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve
                        </Button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeEventProposal(ev.id)}
                        className="p-2 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        aria-label={`Delete ${ev.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<CalendarDays className="h-5 w-5" />}
              title="No event proposals yet"
              description="Once an approved club submits an event from the Coordinator Portal, it appears here for your Approve/Reject decision."
            />
          )}
        </div>
      )}

      {/* ATTENDANCE MANAGEMENT */}
      {activeTab === 'attendance' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#0F172A]">Campus Attendance Records</h2>
            <Badge tone="neutral">Demo check-in log</Badge>
          </div>
          <div className="table-scroll">
            <table className="w-full min-w-[660px] text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Check-in</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 pl-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {INITIAL_ATTENDANCE.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-[#0F172A]">{rec.studentName}</p>
                      <p className="text-xs font-mono text-[#64748B]">{rec.studentId}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#475569]">
                      <p className="font-medium text-[#0F172A]">{rec.eventTitle}</p>
                      <p>{rec.date}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold tabular-nums">
                      {rec.checkInTime}
                    </td>
                    <td className="py-3.5 px-4 text-xs">{rec.method}</td>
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

      {/* CREDIT MANAGEMENT (reuses dynamic Course Credit Tracking engine!) */}
      {activeTab === 'credits' && <AdminCreditManager />}

      {/* REPORTS & ANALYTICS */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AnalyticsBarChart
              title="Student Participation Growth"
              subtitle="Monthly event registrations (demo data)"
              primaryLabel="Registrations"
              data={MONTHLY_PARTICIPATION_SERIES.map((p) => ({
                label: p.label,
                primary: p.registrations,
              }))}
              primaryColorClass="bg-[#1D4ED8]"
            />
            <AnalyticsBarChart
              title="Events Hosted per Month"
              subtitle="Verified club events completed"
              primaryLabel="Events"
              data={MONTHLY_PARTICIPATION_SERIES.map((p) => ({
                label: p.label,
                primary: p.events,
              }))}
              primaryColorClass="bg-[#0D9488]"
            />
          </div>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-[#EFF6FF] flex items-center justify-center">
                <ClipboardCheck className="h-5 w-5 text-[#1D4ED8]" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Semester Participation Summary
                </h3>
                <p className="text-xs text-[#64748B]">
                  Backend export (CSV / PDF) can be connected here in the next phase.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                addToast(
                  'Summary ready',
                  'Report snapshot prepared (demo mode — no file uploaded).',
                  'info'
                )
              }
            >
              Generate Summary
            </Button>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS */}
      {activeTab === 'notifications' && (
        notifications.length > 0 ? (
          <section className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#F1F5F9] card-shadow overflow-hidden">
            {notifications.map((n) => (
              <div key={n.id} className="p-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">{n.title}</p>
                  <p className="text-xs text-[#64748B] mt-1">{n.message}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone={n.read ? 'neutral' : 'teal'}>{n.read ? 'Read' : 'New'}</Badge>
                  <span className="text-xs text-[#64748B]">{n.time}</span>
                </div>
              </div>
            ))}
          </section>
        ) : (
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title="No notifications yet"
            description="System alerts, club approvals, and credit updates will appear here."
          />
        )
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow max-w-2xl space-y-5">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Institutional Settings</h2>
            <p className="text-xs text-[#64748B]">Portal defaults and notification preferences</p>
          </div>
          <InputField
            label="Student Life Contact Email"
            value={institutionEmail}
            onChange={(e) => setInstitutionEmail(e.target.value)}
          />
          <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">Auto-approve minor room bookings</p>
              <p className="text-xs text-[#64748B]">Allow recurring club meetings under 25 seats</p>
            </div>
            <input
              type="checkbox"
              checked={autoApproveVenues}
              onChange={(e) => setAutoApproveVenues(e.target.checked)}
              className="h-4.5 w-4.5 accent-[#1D4ED8]"
            />
          </label>
          <Button
            variant="primary"
            onClick={() => addToast('Settings saved', 'Preferences updated locally.', 'success')}
          >
            Save Settings
          </Button>
        </section>
      )}

      <ConfirmDialog
        isOpen={Boolean(pendingAction)}
        onClose={() => setPendingAction(null)}
        onConfirm={applyApprovalDecision}
        title={
          pendingAction?.action === 'approved'
            ? `Approve ${pendingAction.name}?`
            : `Reject ${pendingAction?.name}?`
        }
        description={
          pendingAction?.action === 'approved'
            ? 'This marks the club proposal as approved in the admin queue.'
            : 'This declines the club proposal and notifies the applicant in demo mode.'
        }
        confirmLabel={pendingAction?.action === 'approved' ? 'Confirm Approval' : 'Confirm Rejection'}
        tone={pendingAction?.action === 'approved' ? 'teal' : 'danger'}
      />
      <ConfirmDialog
        isOpen={Boolean(accountToDelete)}
        onClose={() => setAccountToDelete(null)}
        onConfirm={handleDeleteAccount}
        title={`Remove ${accountToDelete?.fullName}?`}
        description="This permanently deletes the account and terminates its active session."
        confirmLabel="Remove Account"
        tone="danger"
      />

      <Modal
        isOpen={Boolean(selectedClubRecord)}
        onClose={() => setSelectedClubRecord(null)}
        title={selectedClubRecord?.clubName || 'Club Details'}
        subtitle={
          selectedClubRecord
            ? `${selectedClubRecord.category} · ${selectedClubRecord.department}`
            : undefined
        }
      >
        {selectedClubRecord && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="teal">Approved</Badge>
              <Badge tone="navy">{selectedClubRecord.category}</Badge>
              {selectedClubRecord.reviewedAt && (
                <span className="text-xs text-[#64748B]">
                  Approved on {new Date(selectedClubRecord.reviewedAt).toLocaleDateString()} by{' '}
                  {selectedClubRecord.reviewedBy || 'Administrator'}
                </span>
              )}
            </div>
            <p className="text-[#475569] leading-relaxed">{selectedClubRecord.description}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B]">Coordinator</p>
                <p className="font-bold text-[#0F172A] mt-0.5">
                  {selectedClubRecord.coordinatorName}
                </p>
                <p className="text-xs text-[#1D4ED8]">{selectedClubRecord.coordinatorEmail}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B]">Department</p>
                <p className="font-bold text-[#0F172A] mt-0.5">{selectedClubRecord.department}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B]">Meeting Schedule</p>
                <p className="font-bold text-[#0F172A] mt-0.5">
                  {selectedClubRecord.meetingSchedule}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-xs text-[#64748B]">Venue &amp; Capacity</p>
                <p className="font-bold text-[#0F172A] mt-0.5">
                  {selectedClubRecord.venue} · Est. {selectedClubRecord.expectedMembers} members
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog
        isOpen={Boolean(pendingEventAction)}
        onClose={() => setPendingEventAction(null)}
        onConfirm={applyEventDecision}
        title={
          pendingEventAction?.action === 'approved'
            ? `Approve "${pendingEventAction.title}"?`
            : `Reject "${pendingEventAction?.title}"?`
        }
        description={
          pendingEventAction?.action === 'approved'
            ? 'Approving this event publishes it immediately so students can register.'
            : 'Rejecting this event hides it from student registration.'
        }
        confirmLabel={
          pendingEventAction?.action === 'approved' ? 'Confirm Approval' : 'Confirm Rejection'
        }
        tone={pendingEventAction?.action === 'approved' ? 'teal' : 'danger'}
      />

      <Modal
        isOpen={Boolean(selectedEventRecord)}
        onClose={() => setSelectedEventRecord(null)}
        title={selectedEventRecord?.title || 'Event Details'}
        subtitle={
          selectedEventRecord
            ? `${selectedEventRecord.clubName} · ${selectedEventRecord.category}`
            : undefined
        }
      >
        {selectedEventRecord && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                tone={
                  selectedEventRecord.status === 'approved'
                    ? 'teal'
                    : selectedEventRecord.status === 'rejected'
                      ? 'danger'
                      : 'warning'
                }
              >
                {selectedEventRecord.status.toUpperCase()}
              </Badge>
              <span className="text-xs text-[#64748B]">
                {selectedEventRecord.date} · {selectedEventRecord.time} ·{' '}
                {selectedEventRecord.venue}
              </span>
            </div>
            <p className="text-[#475569] leading-relaxed">{selectedEventRecord.description}</p>
            {selectedEventRecord.subEvents && selectedEventRecord.subEvents.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Sub-Events ({selectedEventRecord.subEvents.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedEventRecord.subEvents.map((se) => (
                    <Badge key={se.id} tone="teal">
                      {se.name}
                      {se.schedule ? ` · ${se.schedule}` : ''}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-2 pt-3 border-t border-[#E2E8F0]">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Registered Students ({selectedEventRecord.registrants.length} /{' '}
                {selectedEventRecord.capacity})
              </h3>
              {selectedEventRecord.registrants.length > 0 ? (
                <ul className="divide-y divide-[#F1F5F9]">
                  {selectedEventRecord.registrants.map((r) => (
                    <li key={r.userId} className="py-2.5 space-y-1.5 text-xs">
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
                      <p className="text-[11px] text-[#64748B]">
                        {r.department ? `Dept: ${r.department}` : ''}
                        {r.collegeName ? ` · ${r.collegeName}` : ''}
                      </p>
                      {r.selectedSubEvents && r.selectedSubEvents.length > 0 && (
                        <div className="flex flex-wrap gap-1">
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
              ) : (
                <p className="text-xs text-[#64748B]">No students have registered yet.</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
