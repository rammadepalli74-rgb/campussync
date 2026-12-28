import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Eye,
  Mail,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import {
  ABOUT_VALUES,
  GOVERNANCE_TEAM,
  HERO_STATS,
  PLATFORM_NAME,
  UNIVERSITY_NAME,
} from '../services/mockData';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const VALUE_ICONS = [CalendarCheck, ShieldCheck, Sparkles, Users];

export function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Header banner */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-[#E2E8F0] p-8 sm:p-12 card-shadow">
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-[#EFF6FF]/80 to-transparent" aria-hidden="true" />
        <div className="relative max-w-3xl space-y-5">
          <Badge tone="primary">About {PLATFORM_NAME}</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-[#0F172A] leading-tight">
            Building a More Connected, Well-Coordinated Campus
          </h1>
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {PLATFORM_NAME} is {UNIVERSITY_NAME}&apos;s dedicated Campus Coordination System for
            Club Management—designed to replace fragmented emails and overlapping bookings with one
            clear, student-friendly digital home.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/clubs">
              <Button variant="primary">
                Explore Clubs
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/events">
              <Button variant="outline">View Campus Events</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-7 card-shadow space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">
            <Target className="h-6 w-6 text-[#1D4ED8]" />
          </div>
          <h2 className="text-xl font-bold text-[#0F172A]">Our Mission</h2>
          <p className="text-sm sm:text-[15px] text-[#64748B] leading-relaxed">
            Empower every student organization to focus on learning, creativity, and community
            impact by removing administrative friction around club onboarding, scheduling, venue
            coordination, and event participation.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-7 card-shadow space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">
            <Eye className="h-6 w-6 text-[#1D4ED8]" />
          </div>
          <h2 className="text-xl font-bold text-[#0F172A]">Our Vision</h2>
          <p className="text-sm sm:text-[15px] text-[#64748B] leading-relaxed">
            A vibrant, transparent university ecosystem where students immediately discover
            communities aligned with their passions, coordinators collaborate effortlessly, and
            administrators make informed decisions backed by real engagement data.
          </p>
        </div>
      </section>

      {/* Impact metrics */}
      <section className="rounded-3xl bg-[#0F1F3D] p-8 sm:p-10 text-white shadow-lg shadow-slate-900/10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {HERO_STATS.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="text-3xl sm:text-4xl font-extrabold">{stat.value}</p>
              <p className="text-sm font-semibold text-blue-50">{stat.label}</p>
              <p className="text-xs text-blue-100/85">{stat.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Principles */}
      <section className="space-y-8">
        <div className="max-w-2xl space-y-2">
          <Badge tone="primary">Why {PLATFORM_NAME}</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            Core Platform Principles
          </h2>
          <p className="text-sm sm:text-base text-[#64748B]">
            Every feature is shaped around the everyday realities of university clubs and campus
            offices.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ABOUT_VALUES.map((value, idx) => {
            const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
            return (
              <div
                key={value.title}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 card-shadow space-y-3"
              >
                <div className="h-11 w-11 rounded-xl bg-[#EFF6FF] flex items-center justify-center">
                  <Icon className="h-5 w-5 text-[#1D4ED8]" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">{value.title}</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{value.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Governance & Role Safeguards */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-7 card-shadow space-y-4">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#1D4ED8]">
            <Building2 className="h-5 w-5" />
            Institutional Governance Policy
          </div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            Secure Role Separation by Design
          </h2>
          <p className="text-sm text-[#64748B] leading-relaxed">
            To protect university scheduling integrity and official approvals, {PLATFORM_NAME}{' '}
            enforces strict role boundaries across all portal workflows:
          </p>
          <ul className="space-y-2.5 text-sm text-[#0F172A]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                <strong>Students</strong> may publicly register to browse clubs and RSVP to events.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                <strong>Club Coordinators</strong> may register with department and club details for
                verification.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4.5 w-4.5 text-[#1D4ED8] shrink-0 mt-0.5" />
              <span>
                <strong>Administrators</strong> are strictly provisioned by the Office of Student
                Life—public admin sign-up is disabled.
              </span>
            </li>
          </ul>
          <div className="pt-2">
            <Link to="/register">
              <Button variant="secondary" size="sm">
                Register as Student or Coordinator
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-extrabold text-[#0F172A]">
            Campus Steering Committee
          </h2>
          {GOVERNANCE_TEAM.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GOVERNANCE_TEAM.map((member) => (
                <div
                  key={member.email}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-5 card-shadow space-y-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-full bg-[#EFF6FF] text-[#1D4ED8] font-display font-bold text-sm flex items-center justify-center shrink-0">
                      {member.name
                        .split(' ')
                        .filter((part) => !part.endsWith('.'))
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join('')}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-[#0F172A] truncate">{member.name}</h3>
                      <p className="text-xs font-semibold text-[#1D4ED8] truncate">{member.role}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#64748B]">{member.department}</p>
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:underline pt-1"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {member.email}
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-dashed border-[#CBD5E1] p-10 text-center space-y-2">
              <Users className="h-6 w-6 text-[#1D4ED8] mx-auto" />
              <p className="text-sm font-bold text-[#0F172A]">No committee members added yet</p>
              <p className="text-xs text-[#64748B]">
                Connect your institutional directory to display steering committee contacts here.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
