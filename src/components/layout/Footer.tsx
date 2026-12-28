import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { BrandMark } from '../../assets/BrandMark';
import { PLATFORM_NAME, UNIVERSITY_NAME } from '../../services/mockData';

export function Footer() {
  return (
    <footer className="bg-white border-t border-[#E2E8F0] mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandMark className="h-9 w-9" />
              <div className="leading-tight">
                <span className="block font-display text-lg font-extrabold text-[#0F172A]">
                  {PLATFORM_NAME}
                </span>
                <span className="block text-xs font-medium text-[#64748B]">
                  {UNIVERSITY_NAME}
                </span>
              </div>
            </Link>
            <p className="text-sm text-[#64748B] leading-relaxed">
              Campus Coordination System for student clubs, club coordinators, and university
              administrators.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F4F6FA] border border-[#E2E8F0] text-xs font-medium text-[#1D4ED8]">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Role-based portal access
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/" className="hover:text-[#1D4ED8] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#1D4ED8] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/clubs" className="hover:text-[#1D4ED8] transition-colors">
                  Explore Clubs
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-[#1D4ED8] transition-colors">
                  Campus Events
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider mb-4">
              Portal Access
            </h3>
            <ul className="space-y-2.5 text-sm text-[#64748B]">
              <li>
                <Link to="/login" className="hover:text-[#1D4ED8] transition-colors">
                  Coordinator &amp; Student Login
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#1D4ED8] transition-colors">
                  Admin Portal Login
                </Link>
              </li>
              <li>
                <Link
                  to="/register?role=student"
                  className="hover:text-[#1D4ED8] transition-colors"
                >
                  Student Registration
                </Link>
              </li>
              <li>
                <Link
                  to="/register?role=coordinator"
                  className="hover:text-[#1D4ED8] transition-colors"
                >
                  Coordinator Registration
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-[#1D4ED8] transition-colors">
                  Forgot Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <p>
            © {new Date().getFullYear()} {PLATFORM_NAME} · Campus Coordination System for Club
            Management.
          </p>
          <p>Ready for institutional backend integration.</p>
        </div>
      </div>
    </footer>
  );
}
