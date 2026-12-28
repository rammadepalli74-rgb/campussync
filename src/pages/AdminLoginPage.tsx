import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { getRoleLabel, loginUser } from '../services/authService';
import { useApp } from '../services/AppContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, setUser, signOut, addToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState('');

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email.trim()) {
      errors.email = 'Please enter your administrator email address.';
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

    const result = loginUser(email, password, 'admin');
    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setUser(result.user);
    addToast(
      `Welcome, ${result.user.fullName.split(' ')[0]}!`,
      'Signed in to the Admin Portal.',
      'success'
    );
    navigate('/dashboard/admin');
  };

  if (user && user.role === 'admin') {
    return (
      <AuthLayout title="Admin Portal" subtitle="Your administrator session is currently active.">
        <div className="space-y-5 py-2">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F4F6FA] border border-[#E2E8F0]">
            <div className="h-12 w-12 rounded-xl bg-[#0F1F3D] text-white flex items-center justify-center shrink-0">
              <UserCircle2 className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                {getRoleLabel(user.role)}
              </p>
              <h2 className="text-lg font-bold text-[#0F172A] truncate">{user.fullName}</h2>
              <p className="text-xs text-[#64748B] truncate">{user.email}</p>
            </div>
          </div>

          <Link to="/dashboard/admin" className="block">
            <Button variant="navy" fullWidth size="lg">
              Open Admin Dashboard
            </Button>
          </Link>

          <Button variant="danger" fullWidth onClick={signOut}>
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Admin Portal"
      subtitle="Restricted institutional sign-in for university administrators."
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#F1F5F9]">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-[#0F1F3D] text-white flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-teal-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Administrator Sign In</h2>
              <p className="text-xs text-[#64748B]">Managed by your institution</p>
            </div>
          </div>
          <Badge tone="navy">Restricted</Badge>
        </div>

        <div className="p-3.5 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] text-xs text-[#475569] leading-relaxed">
          Administrator accounts are provisioned internally and cannot be created through public
          registration.
        </div>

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
            label="Administrator Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="admin@university.edu"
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
            placeholder="Enter administrator password"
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

          <div className="flex items-center justify-end text-sm">
            <Link
              to="/forgot-password"
              className="font-semibold text-[#1D4ED8] hover:text-[#0F1F3D] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <Button type="submit" variant="navy" size="lg" fullWidth>
            Sign In to Admin Portal
          </Button>
        </form>

        <div className="pt-4 border-t border-[#F1F5F9] text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Student or Club Coordinator? Use Portal Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
