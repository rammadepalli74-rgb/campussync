import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandMark } from '../assets/BrandMark';
import { PLATFORM_NAME, UNIVERSITY_NAME } from '../services/mockData';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  highlights?: string[];
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F4F6FA] flex flex-col">
      <header className="w-full px-4 sm:px-6 lg:px-8 py-3.5 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <BrandMark className="h-8 w-8 transition-transform group-hover:scale-105" />
            <div className="leading-tight">
              <span className="block font-display text-base font-extrabold text-[#0F1F3D]">
                {PLATFORM_NAME}
              </span>
              <span className="hidden sm:block text-[11px] text-[#64748B]">{UNIVERSITY_NAME}</span>
            </div>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#64748B] hover:text-[#1D4ED8] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-10 sm:py-14">
        <div className="w-full max-w-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center mb-3">
              <BrandMark className="h-11 w-11 shadow-sm rounded-xl" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F1F3D]">
              {title}
            </h1>
            <p className="text-sm text-[#64748B] leading-relaxed max-w-md mx-auto">{subtitle}</p>
          </div>

          <section className="bg-white rounded-3xl border border-[#E2E8F0] p-6 sm:p-8 card-shadow">
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
