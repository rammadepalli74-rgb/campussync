import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CalendarDays,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  Lock,
  Mail,
  ShieldAlert,
  User,
} from 'lucide-react';
import { RegisterableRole } from '../types';
import { CLUBS, DEPARTMENTS, YEARS_OF_STUDY } from '../services/mockData';
import { getPortalControls, registerUser } from '../services/authService';
import { useApp } from '../services/AppContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';

type FormErrors = Partial<
  Record<
    | 'fullName'
    | 'email'
    | 'department'
    | 'studentId'
    | 'collegeName'
    | 'collegeId'
    | 'yearOfStudy'
    | 'clubName'
    | 'password'
    | 'confirmPassword'
    | 'terms',
    string
  >
>;

function parseRegisterRole(value: string | null): RegisterableRole {
  return value === 'coordinator' ? 'coordinator' : 'student';
}

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setUser, addToast, submitClubRegistration } = useApp();

  const [role, setRole] = useState<RegisterableRole>(() =>
    parseRegisterRole(searchParams.get('role'))
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [studentId, setStudentId] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [yearOfStudy, setYearOfStudy] = useState('');
  const [clubName, setClubName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const paramRole = searchParams.get('role');
    if (paramRole === 'coordinator' || paramRole === 'student') {
      setRole(paramRole);
    }
  }, [searchParams]);

  const passwordChecks = useMemo(
    () => [
      { label: 'At least 8 characters', passed: password.length >= 8 },
      { label: 'One uppercase letter', passed: /[A-Z]/.test(password) },
      { label: 'One number', passed: /\d/.test(password) },
    ],
    [password]
  );

  const clearFieldError = (field: keyof FormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (minimum 2 characters).';
    }

    if (!email.trim()) {
      next.email = 'Please enter your university email address.';
    } else if (!emailRegex.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    if (!department) {
      next.department = 'Please select your academic department.';
    }

    if (role === 'student') {
      if (collegeName.trim().length < 2) {
        next.collegeName = 'Please enter your college name.';
      }
      if (collegeId.trim().length < 3) {
        next.collegeId = 'Please enter your college ID.';
      }
      if (studentId.trim().length < 4) {
        next.studentId = 'Please enter a valid Student ID.';
      }
      if (!yearOfStudy) {
        next.yearOfStudy = 'Please select your year of study.';
      }
    } else {
      if (clubName.trim().length < 3) {
        next.clubName = 'Please enter or select the club you coordinate.';
      }
    }

    if (!password) {
      next.password = 'Please create a password.';
    } else if (password.length < 8 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
      next.password = 'Password must be 8+ characters with an uppercase letter and a number.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      next.confirmPassword = 'Passwords do not match.';
    }

    if (!acceptedTerms) {
      next.terms = 'Please agree to the Campus Coordination guidelines to continue.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    const result = registerUser({
      fullName,
      email,
      password,
      role,
      department,
      studentId: role === 'student' ? studentId : undefined,
      collegeName: role === 'student' ? collegeName : undefined,
      collegeId: role === 'student' ? collegeId : undefined,
      yearOfStudy: role === 'student' ? yearOfStudy : undefined,
      clubName: role === 'coordinator' ? clubName : undefined,
    });

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setUser(result.user);
    if (role === 'coordinator' && clubName.trim()) {
      submitClubRegistration({
        clubName: clubName.trim(),
        department,
        coordinatorId: result.user.id,
        coordinatorName: result.user.fullName,
        coordinatorEmail: result.user.email,
      });
    }
    addToast(
      'Account created!',
      role === 'coordinator'
        ? 'Your club registration has been submitted for Administrator approval.'
        : 'Welcome to CampusSync! Your Student Dashboard is ready.',
      'success'
    );
    navigate(role === 'student' ? '/dashboard/student' : '/dashboard/coordinator');
  };

  const portalControls = getPortalControls();
  const isRegistrationPaused =
    role === 'student'
      ? !portalControls.studentRegistrationEnabled
      : !portalControls.coordinatorRegistrationEnabled;

  return (
    <AuthLayout
      title="Join your campus community"
      subtitle="Create a Student or Club Coordinator account to connect with recognized clubs, RSVP to events, and collaborate smoothly."
      highlights={[
        'Public registration open for Students & Club Coordinators',
        'Instant access to the club directory and event calendar',
        'Strict role separation keeps university administration secure',
      ]}
    >
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-extrabold text-[#0F172A]">Create Account</h2>
          <p className="text-sm text-[#64748B] mt-1">
            Choose your role below to complete registration.
          </p>
        </div>

        {/* Role Selector — STRICTLY Student & Club Coordinator only */}
        <div className="grid grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-[#F4F6FA] border border-[#E2E8F0]" role="tablist" aria-label="Registration role">
          <button
            type="button"
            role="tab"
            aria-selected={role === 'student'}
            onClick={() => {
              setRole('student');
              setErrors({});
              setFormError('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              role === 'student'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-[#64748B] hover:text-[#1D4ED8] hover:bg-white/70'
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            Student
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'coordinator'}
            onClick={() => {
              setRole('coordinator');
              setErrors({});
              setFormError('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
              role === 'coordinator'
                ? 'bg-[#1D4ED8] text-white shadow-sm'
                : 'text-[#64748B] hover:text-[#1D4ED8] hover:bg-white/70'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Club Coordinator
          </button>
        </div>

        {/* Explicit admin restriction note */}
        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#EFF6FF]/80 border border-[#DBEAFE] text-xs text-[#0F1F3D]">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Note:</strong> Administrator accounts cannot be created through public
            registration and are provisioned directly by the Office of Student Life.
          </p>
        </div>

        {isRegistrationPaused && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <p className="leading-relaxed">
              New <strong>{role === 'coordinator' ? 'Club Coordinator' : 'Student'}</strong>{' '}
              registrations are currently paused by the Administrator.
            </p>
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Full Name"
              name="fullName"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                clearFieldError('fullName');
              }}
              error={errors.fullName}
              leftIcon={<User className="h-4 w-4" />}
              required
            />

            <InputField
              label="University Email"
              name="email"
              type="email"
              placeholder="name@university.edu"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              error={errors.email}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="department" className="block text-sm font-medium text-[#0F172A]">
              Department<span className="text-red-500 ml-0.5">*</span>
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
              <select
                id="department"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  clearFieldError('department');
                }}
                className={`w-full rounded-xl border bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                  errors.department
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-[#E2E8F0] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                }`}
              >
                <option value="">Select your department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
            {errors.department && (
              <p className="text-xs font-medium text-red-600">{errors.department}</p>
            )}
          </div>

          {role === 'student' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="College Name"
                  name="collegeName"
                  placeholder="Enter your college name"
                  value={collegeName}
                  onChange={(e) => {
                    setCollegeName(e.target.value);
                    clearFieldError('collegeName');
                  }}
                  error={errors.collegeName}
                  leftIcon={<Building2 className="h-4 w-4" />}
                  required
                />

                <InputField
                  label="College ID"
                  name="collegeId"
                  placeholder="Enter your college ID"
                  value={collegeId}
                  onChange={(e) => {
                    setCollegeId(e.target.value);
                    clearFieldError('collegeId');
                  }}
                  error={errors.collegeId}
                  leftIcon={<Hash className="h-4 w-4" />}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Student ID / Roll No."
                  name="studentId"
                  placeholder="Enter your student ID"
                  value={studentId}
                  onChange={(e) => {
                    setStudentId(e.target.value);
                    clearFieldError('studentId');
                  }}
                  error={errors.studentId}
                  leftIcon={<Hash className="h-4 w-4" />}
                  required
                />

                <div className="space-y-1.5">
                  <label htmlFor="yearOfStudy" className="block text-sm font-medium text-[#0F172A]">
                    Year of Study<span className="text-red-500 ml-0.5">*</span>
                  </label>
                  <select
                    id="yearOfStudy"
                    value={yearOfStudy}
                    onChange={(e) => {
                      setYearOfStudy(e.target.value);
                      clearFieldError('yearOfStudy');
                    }}
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 ${
                      errors.yearOfStudy
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                        : 'border-[#E2E8F0] focus:border-[#1D4ED8] focus:ring-[#1D4ED8]/15'
                    }`}
                  >
                    <option value="">Select year</option>
                    {YEARS_OF_STUDY.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  {errors.yearOfStudy && (
                    <p className="text-xs font-medium text-red-600">{errors.yearOfStudy}</p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <InputField
                label="Club or Society Name"
                name="clubName"
                list="existing-clubs-list"
                placeholder="Select or type your club name"
                value={clubName}
                onChange={(e) => {
                  setClubName(e.target.value);
                  clearFieldError('clubName');
                }}
                error={errors.clubName}
                leftIcon={<CalendarDays className="h-4 w-4" />}
                hint="Coordinator registrations are tagged for Office of Student Life verification."
                required
              />
              <datalist id="existing-clubs-list">
                {CLUBS.map((club) => (
                  <option key={club.id} value={club.name} />
                ))}
              </datalist>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFieldError('password');
              }}
              error={errors.password}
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

            <InputField
              label="Confirm Password"
              name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearFieldError('confirmPassword');
              }}
              error={errors.confirmPassword}
              leftIcon={<Lock className="h-4 w-4" />}
              rightSlot={
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1D4ED8] hover:bg-[#EFF6FF] cursor-pointer"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              required
            />
          </div>

          {/* Password checklist */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
            {passwordChecks.map((check) => (
              <span
                key={check.label}
                className={`inline-flex items-center gap-1 font-medium ${
                  check.passed ? 'text-emerald-700' : 'text-[#64748B]'
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full inline-flex items-center justify-center ${
                    check.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Check className="h-2.5 w-2.5" />
                </span>
                {check.label}
              </span>
            ))}
          </div>

          {/* Terms */}
          <div className="space-y-1">
            <label className="flex items-start gap-2.5 text-xs text-[#64748B] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  clearFieldError('terms');
                }}
                className="h-4 w-4 mt-0.5 rounded border-[#E2E8F0] text-[#1D4ED8] accent-[#1D4ED8]"
              />
              <span className="leading-relaxed">
                I confirm that the details provided are accurate and agree to follow the university
                club coordination and code-of-conduct guidelines.
              </span>
            </label>
            {errors.terms && <p className="text-xs font-medium text-red-600">{errors.terms}</p>}
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Create {role === 'coordinator' ? 'Coordinator' : 'Student'} Account
          </Button>
        </form>

        <div className="pt-4 border-t border-[#F1F5F9] text-center text-sm text-[#64748B]">
          Already registered?{' '}
          <Link to={`/login?role=${role}`} className="font-semibold text-[#1D4ED8] hover:underline">
            Sign in here
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
