import { FormEvent, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { RegisterableRole } from '../types';
import { getPortalControls, getRoleLabel, loginUser } from '../services/authService';
import { useApp } from '../services/AppContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';

const PORTAL_OPTIONS: Array<{
  id: RegisterableRole;
  label: string;
  helper: string;
  icon: typeof GraduationCap;
}> = [
  {
    id: 'coordinator',
    label: 'Club Coordinator Portal',
    helper: 'Manage club profiles, schedules, events, and QR attendance.',
    icon: CalendarDays,
  },
  {
    id: 'student',
    label: 'Student Portal',
    helper: 'Explore clubs, RSVP to events, and track your course credits.',
    icon: GraduationCap,
  },
];

function parseMemberRoleParam(value: string | null): RegisterableRole {
  return value === 'coordinator' ? 'coordinator' : 'student';
}

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, setUser, signOut, addToast } = useApp();

  const roleParam = searchParams.get('role');
  const [role, setRole] = useState<RegisterableRole>(() => parseMemberRoleParam(roleParam));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (roleParam === 'coordinator' || roleParam === 'student') {
      setRole(roleParam);
    }
  }, [roleParam]);

  if (roleParam === 'admin') {
    return <Navigate to="/admin/login" replace />;
  }

  const activePortal = PORTAL_OPTIONS.find((opt) => opt.id === role)!;
  const portalControls = getPortalControls();
  const isPortalPaused =
    role === 'student'
      ? !portalControls.studentLoginEnabled
      : !portalControls.coordinatorLoginEnabled;

  const handleRoleSwitch = (nextRole: RegisterableRole) => {
    setRole(nextRole);
    setFormError('');
    setFieldErrors({});
  };

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      errors.email = 'Please enter your university email address.';
    } else if (!emailRegex.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    const result = loginUser(email, password, role);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setUser(result.user);
    addToast(
      `Welcome back, ${result.user.fullName.split(' ')[0]}!`,
      `Signed in to the ${activePortal.label}.`,
      'success'
    );
    navigate(result.user.role === 'coordinator' ? '/dashboard/coordinator' : '/dashboard/student');
  };

  if (user) {
    const dashboardLink =
      user.role === 'admin'
        ? '/dashboard/admin'
        : user.role === 'coordinator'
          ? '/dashboard/coordinator'
          : '/dashboard/student';
    const dashboardLabel =
      user.role === 'admin'
        ? 'Open Admin Dashboard'
        : user.role === 'coordinator'
          ? 'Open Coordinator Portal'
          : 'Open Student Portal';

    return (
      <AuthLayout
        title="You're already signed in"
        subtitle="Jump straight into your portal or sign out to switch accounts."
      >
        <div className="space-y-5 py-2">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F4F6FA] border border-[#E2E8F0]">
            <div className="h-12 w-12 rounded-xl bg-[#EFF6FF] flex items-center justify-center shrink-0">
              <UserCircle2 className="h-7 w-7 text-[#1D4ED8]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                {getRoleLabel(user.role)}
              </p>
              <h2 className="text-lg font-bold text-[#0F172A] truncate">{user.fullName}</h2>
              <p className="text-xs text-[#64748B] truncate">{user.email}</p>
            </div>
          </div>

          <Link to={dashboardLink} className="block">
            <Button variant="primary" fullWidth size="lg">
              {dashboardLabel}
            </Button>
          </Link>

          <div className="grid grid-cols-2 gap-3">
            <Link to="/clubs">
              <Button variant="outline" fullWidth>
                Explore Clubs
              </Button>
            </Link>
            <Link to="/events">
              <Button variant="outline" fullWidth>
                Browse Events
              </Button>
            </Link>
          </div>

          <Button variant="danger" fullWidth onClick={signOut}>
            <LogOut className="h-4 w-4" />
            Sign Out to Switch Accounts
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="CampusSync Login"
      subtitle="One unified login session for the Club Coordinator Portal and Student Portal."
    >
      <div className="space-y-5">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] text-center">
            Select Your Portal
          </p>
          <div
            className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F4F6FA] border border-[#E2E8F0]"
            role="tablist"
            aria-label="Member portal selection"
          >
            {PORTAL_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleRoleSwitch(opt.id)}
                  className={`flex flex-col items-center justify-center gap-1.5 px-2.5 py-3 rounded-xl text-xs font-semibold text-center leading-tight transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D4ED8] text-white shadow-sm'
                      : 'text-[#64748B] hover:text-[#1D4ED8] hover:bg-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#64748B] text-center px-1">{activePortal.helper}</p>
        </div>

        {isPortalPaused && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"
          >
            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5 text-amber-600" />
            <span>
              The <strong>{activePortal.label}</strong> is currently paused by the Administrator.
              Sign-in is temporarily disabled.
            </span>
          </div>
        )}

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
          >
            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <InputField
            label="University Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@university.edu"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            error={fieldErrors.email}
            leftIcon={<Mail className="h-4 w-4" />}
            required
          />

          <InputField
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
            }}
            error={fieldErrors.password}
            leftIcon={<Lock className="h-4 w-4" />}
            rightSlot={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            required
          />

          <div className="flex items-center justify-between gap-2 pt-1 text-sm">
            <label className="inline-flex items-center gap-2 text-[#64748B] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#E2E8F0] text-[#1D4ED8] accent-[#1D4ED8]"
              />
              Remember me
            </label>
            <Link
              to="/forgot-password"
              className="font-semibold text-[#1D4ED8] hover:text-[#0F1F3D] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Sign In to {activePortal.label}
          </Button>
        </form>

        <div className="pt-4 border-t border-[#F1F5F9] space-y-3 text-center text-sm text-[#64748B]">
          <p>
            Don&apos;t have an account yet?{' '}
            <Link
              to={`/register?role=${role}`}
              className="font-semibold text-[#1D4ED8] hover:underline"
            >
              Register as {role === 'coordinator' ? 'Club Coordinator' : 'Student'}
            </Link>
          </p>
          <p className="text-xs">
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F1F3D] hover:text-[#1D4ED8] transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#0D9488]" />
              Administrator? Go to Admin Portal →
            </Link>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
}
