import { ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import { BrandMark } from '../assets/BrandMark';
import { AppNotification } from '../services/dashboardData';
import { PLATFORM_NAME } from '../services/mockData';
import { getRoleLabel } from '../services/authService';
import { UserAccount } from '../types';
import { NotificationPanel } from '../components/ui/NotificationPanel';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export interface SidebarItem {
  id: string;
  label: string;
  icon: typeof Bell;
  badge?: string | number;
  group?: string;
}

interface DashboardLayoutProps {
  user: UserAccount;
  roleAccentLabel: string;
  items: SidebarItem[];
  activeItem: string;
  onSelectItem: (id: string) => void;
  pageTitle: string;
  pageSubtitle?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  notifications: AppNotification[];
  onMarkAllNotificationsRead: () => void;
  onMarkNotificationRead: (id: string) => void;
  onLogout: () => void;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({
  user,
  roleAccentLabel,
  items,
  activeItem,
  onSelectItem,
  pageTitle,
  pageSubtitle,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records, clubs, events...',
  notifications,
  onMarkAllNotificationsRead,
  onMarkNotificationRead,
  onLogout,
  headerActions,
  children,
}: DashboardLayoutProps) {
  // Desktop starts expanded; tablet (768px-1023px) defaults to compact icon rail via CSS/state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [tabletExpanded, setTabletExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const initials = user.fullName
    .split(' ')
    .filter((part) => part && !part.endsWith('.'))
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const handleNavClick = (id: string) => {
    if (id === 'logout') {
      setLogoutConfirmOpen(true);
      setMobileMenuOpen(false);
      return;
    }
    onSelectItem(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = (mode: 'desktop' | 'tablet' | 'mobile') => {
    const isCompact =
      mode === 'desktop' ? sidebarCollapsed : mode === 'tablet' ? !tabletExpanded : false;
    const isMobile = mode === 'mobile';

    return (
      <div className="flex h-full flex-col bg-[#0F1F3D] text-slate-200">
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between px-3.5 border-b border-white/10 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-3 min-w-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <BrandMark className="h-9 w-9 shrink-0" inverted />
            {!isCompact && (
              <div className="min-w-0 leading-tight">
                <span className="block font-display text-base font-extrabold text-white truncate">
                  {PLATFORM_NAME}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-teal-300 truncate">
                  {roleAccentLabel}
                </span>
              </div>
            )}
          </Link>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : mode === 'tablet' ? (
            <button
              type="button"
              onClick={() => setTabletExpanded((prev) => !prev)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label={tabletExpanded ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {tabletExpanded ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation items */}
        <nav
          className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1 overscroll-contain"
          aria-label={`${roleAccentLabel} sidebar`}
        >
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            const isLogout = item.id === 'logout';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={isCompact ? item.label : undefined}
                className={`group relative w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isLogout
                    ? 'text-red-300 hover:bg-red-500/15 hover:text-red-200 mt-3'
                    : isActive
                      ? 'bg-[#1D4ED8] text-white shadow-sm shadow-blue-950/40'
                      : 'text-slate-300 hover:bg-[#1C3563] hover:text-white'
                } ${isCompact ? 'justify-center px-0' : ''}`}
              >
                {isActive && !isLogout && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-teal-300"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-4.5 w-4.5 shrink-0" />
                {!isCompact && (
                  <>
                    <span className="flex-1 text-left truncate">{item.label}</span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-teal-400/20 text-teal-200'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar footer user summary */}
        <div className="p-3 border-t border-white/10 shrink-0">
          <div
            className={`flex items-center gap-3 rounded-xl bg-white/5 p-2.5 ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <div className="h-9 w-9 rounded-lg bg-[#0D9488] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              {initials || 'CS'}
            </div>
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-white truncate">{user.fullName}</p>
                <p className="text-[11px] text-slate-400 truncate">{getRoleLabel(user.role)}</p>
              </div>
            )}
          </div>
          {!isCompact && (
            <div className="mt-2.5 flex items-center justify-between px-1">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 hover:text-teal-300 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Public Portal
              </Link>
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-300 hover:text-red-200 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex bg-[#F4F6FA] text-[#0F172A] overflow-x-clip">
      {/* Laptop & Desktop sidebar (1024px+) */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen h-[100dvh] transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderSidebarContent('desktop')}
      </aside>

      {/* Tablet collapsible rail sidebar (768px - 1023px) */}
      <aside
        className={`hidden md:block lg:hidden shrink-0 sticky top-0 h-screen h-[100dvh] transition-all duration-200 ${
          tabletExpanded ? 'w-60' : 'w-[72px]'
        }`}
      >
        {renderSidebarContent('tablet')}
      </aside>

      {/* Mobile slide-over drawer (< 768px) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex bg-[#0F1F3D]/60 backdrop-blur-[1px]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-[280px] max-w-[85vw] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent('mobile')}
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
          <div className="h-16 px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-xl text-[#0F1F3D] hover:bg-[#F1F5F9] cursor-pointer shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-lg font-extrabold text-[#0F172A] truncate">
                  {pageTitle}
                </h1>
                {pageSubtitle && (
                  <p className="hidden sm:block text-xs text-[#64748B] truncate">{pageSubtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {onSearchChange !== undefined && (
                <>
                  <div className="hidden lg:block relative w-52 xl:w-72">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                    <input
                      type="text"
                      value={searchValue ?? ''}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="w-full rounded-xl border border-[#E2E8F0] bg-[#F4F6FA] pl-9 pr-3 py-2 text-xs text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen((p) => !p)}
                    className="lg:hidden p-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:text-[#1D4ED8] cursor-pointer"
                    aria-label="Toggle search bar"
                  >
                    <Search className="h-4.5 w-4.5" />
                  </button>
                </>
              )}

              {headerActions}

              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                className="relative p-2 rounded-xl border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#1D4ED8]/40 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                aria-label="Open notifications"
              >
                <Bell className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4.5 min-w-[18px] px-1 rounded-full bg-[#0D9488] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onSelectItem(items.some((i) => i.id === 'profile') ? 'profile' : 'settings')
                }
                className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-[#F4F6FA] border border-[#E2E8F0] hover:border-[#1D4ED8]/40 transition-colors cursor-pointer"
              >
                <span className="h-6.5 w-6.5 rounded-full bg-[#0F1F3D] text-white text-[10px] font-bold flex items-center justify-center">
                  {initials || 'U'}
                </span>
                <span className="text-xs font-semibold text-[#0F172A] max-w-[100px] truncate">
                  {user.fullName.split(' ')[0]}
                </span>
              </button>
            </div>
          </div>

          {/* Expandable mobile / tablet search bar */}
          {onSearchChange !== undefined && mobileSearchOpen && (
            <div className="lg:hidden px-3.5 sm:px-6 pb-3 pt-1 border-t border-[#F1F5F9]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                <input
                  type="text"
                  value={searchValue ?? ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoFocus
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F4F6FA] pl-9 pr-9 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#1D4ED8] focus:outline-none"
                />
                {searchValue && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#64748B] hover:text-[#0F172A]"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </header>

        {/* Scrollable page body */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto space-y-5 sm:space-y-6">
          {children}
        </main>
      </div>

      <NotificationPanel
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkAllRead={onMarkAllNotificationsRead}
        onMarkRead={onMarkNotificationRead}
      />

      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={onLogout}
        title="Sign out of CampusSync?"
        description="You will be returned to the public home page. Your saved credits, club memberships, and RSVPs remain preserved."
        confirmLabel="Sign Out"
        tone="danger"
      />
    </div>
  );
}
