import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Mail, RefreshCw } from 'lucide-react';
import { requestPasswordReset } from '../services/authService';
import { useApp } from '../services/AppContext';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/ui/Button';
import { InputField } from '../components/ui/InputField';

export function ForgotPasswordPage() {
  const { addToast } = useApp();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const result = requestPasswordReset(email);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    setSubmittedMessage(result.message);
    addToast('Reset link queued', 'Check your university inbox for recovery steps.', 'success');
  };

  const handleResend = () => {
    addToast('Reset link re-sent', `Another recovery email was queued for ${email}.`, 'info');
  };

  return (
    <AuthLayout
      title="Reset your account password"
      subtitle="Enter your registered university email address and we will send secure recovery instructions."
      highlights={[
        'Works for Student, Club Coordinator, and Admin accounts',
        'Reset links expire automatically after 30 minutes',
        'Still stuck? Contact Student Life IT support anytime',
      ]}
    >
      {submittedMessage ? (
        <div className="space-y-6 py-4">
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
            <CheckCircle2 className="h-7 w-7 text-emerald-600" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#0F172A]">Check your inbox</h2>
            <p className="text-sm text-[#64748B] leading-relaxed">{submittedMessage}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F4F6FA] border border-[#E2E8F0] text-xs text-[#64748B] leading-relaxed">
            Didn&apos;t see the message after a minute? Check your spam/promotions folder or
            request another link below.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button variant="secondary" onClick={handleResend}>
              <RefreshCw className="h-4 w-4" />
              Resend Email
            </Button>
            <Link to="/login">
              <Button variant="primary" fullWidth>
                Return to Sign In
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center">
            <KeyRound className="h-6 w-6 text-[#1D4ED8]" />
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">Forgot Password?</h2>
            <p className="text-sm text-[#64748B] mt-1 leading-relaxed">
              No worries—enter the email associated with your CampusSync account and we&apos;ll send
              you reset instructions.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <InputField
              label="Registered University Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your university email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              error={error}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />

            <Button type="submit" variant="primary" size="lg" fullWidth>
              Send Reset Instructions
            </Button>
          </form>

          <div className="pt-4 border-t border-[#F1F5F9] flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
            <Link to="/register" className="text-[#64748B] hover:text-[#1D4ED8] transition-colors">
              Need a new account?
            </Link>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
