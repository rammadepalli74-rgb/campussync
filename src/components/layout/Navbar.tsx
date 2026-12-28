import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, UserCircle2, ChevronRight } from 'lucide-react';
import { BrandMark } from '../../assets/BrandMark';
import { PLATFORM_NAME, UNIVERSITY_NAME } from '../../services/mockData';
import { getRoleLabel } from '../../services/authService';
import { useApp } from '../../services/AppContext';
import { Button } from '../ui/Button';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Explore Clubs', to: '/clubs' },
  { label: 'Events', to: '/events' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useApp();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const dashboardPath =
    user?.role === 'admin'
      ? '/dashboard/admin'
      : user?.role === 'coordinator'
        ? '/dashboard/coordinator'
        : user?.role === 'student'
          ? '/dashboard/student'
          : null;

  const dashboardLabel =
    user?.role === 'admin'
      ? 'Admin Console'
      : user?.role === 'coordinator'
        ? 'Coordinator Hub'
        : 'Dashboard';

  return (
    <header className="sticky top-0 z-40 w-full bg-white/92 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-3 shrink-0 group focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark className="h-9 w-9 transition-transform duration-200 group-hover:scale-105" />
          <div className="leading-tight">
            <span className="block font-display text-lg font-extrabold tracking-tight text-[#0F172A]">
              {PLATFORM_NAME}
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-[#64748B]">
              {UNIVERSITY_NAME}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#F4F6FA]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
          {dashboardPath && (
            <NavLink
              to={dashboardPath}
              className={({ isActive }) =>
                `px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#0F1F3D] text-white'
                    : 'text-[#1D4ED8] hover:bg-[#EFF6FF]'
                }`
              }
            >
              {dashboardLabel}
            </NavLink>
          )}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 pl-3 pr-3.5 py-1.5 rounded-full bg-[#F4F6FA] border border-[#E2E8F0]">
                <UserCircle2 className="h-5 w-5 text-[#1D4ED8]" />
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-[#0F172A] max-w-[140px] truncate">
                    {user.fullName}
                  </p>
                  <p className="text-[11px] font-medium text-[#1D4ED8]">
                    {getRoleLabel(user.role)}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center rounded-xl p-2 text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8] transition-colors cursor-pointer"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 pt-3 pb-5 shadow-lg">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'text-[#64748B] hover:bg-[#F4F6FA] hover:text-[#1D4ED8]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {dashboardPath && (
              <NavLink
                to={dashboardPath}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0F1F3D] text-white'
                      : 'text-[#1D4ED8] hover:bg-[#EFF6FF]'
                  }`
                }
              >
                {dashboardLabel}
              </NavLink>
            )}
          </nav>

          <div className="mt-4 pt-4 border-t border-[#E2E8F0]">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0]">
                  <UserCircle2 className="h-7 w-7 text-[#1D4ED8] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F172A] truncate">{user.fullName}</p>
                    <p className="text-xs font-medium text-[#1D4ED8]">
                      {getRoleLabel(user.role)} · {user.email}
                    </p>
                  </div>
                </div>
                <Button variant="outline" fullWidth onClick={handleSignOut}>
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" fullWidth>
                    Log In
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="primary" fullWidth>
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
