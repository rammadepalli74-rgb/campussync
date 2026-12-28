import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Calendar,
  Check,
  Hash,
  Layers,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { CampusEvent } from '../../types';
import { DEPARTMENTS } from '../../services/mockData';
import { getEventGroupMeta } from '../../services/eventService';
import { useApp } from '../../services/AppContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { InputField } from '../ui/InputField';
import { Modal } from '../ui/Modal';

interface EventRegistrationModalProps {
  event: CampusEvent | null;
  onClose: () => void;
}

export function EventRegistrationModal({ event, onClose }: EventRegistrationModalProps) {
  const { user, submitEventRegistration } = useApp();

  const [fullName, setFullName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [collegeEmail, setCollegeEmail] = useState('');
  const [selectedSubEvents, setSelectedSubEvents] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!event) return;
    setFullName(user?.fullName || '');
    setRegistrationNumber(user?.studentId || user?.collegeId || '');
    setDepartment(user?.department || '');
    setCollegeEmail(user?.email || '');
    setSelectedSubEvents([]);
    setError('');
  }, [event, user]);

  if (!event) return null;

  const subEvents = event.subEvents ?? [];
  const meta = getEventGroupMeta(event.eventGroup);
  const seatsLeft = Math.max(0, event.capacity - event.registeredCount);

  const toggleSubEvent = (name: string) => {
    setSelectedSubEvents((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
    if (error) setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const result = submitEventRegistration(event.id, {
      fullName,
      registrationNumber,
      department,
      collegeEmail,
      selectedSubEvents,
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(event)}
      onClose={onClose}
      title="Event Registration"
      subtitle={`${event.title} · ${event.clubName}`}
    >
      {!user ? (
        <div className="py-6 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-[#EFF6FF] flex items-center justify-center">
            <Lock className="h-5 w-5 text-[#1D4ED8]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#0F172A]">Student Sign In Required</h3>
            <p className="text-sm text-[#64748B]">
              Please sign in through the Student Portal to submit your registration details.
            </p>
          </div>
          <div className="flex justify-center gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Link to="/login?role=student">
              <Button variant="primary">Go to Student Login</Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Event snapshot strip */}
          <div className="p-4 rounded-2xl bg-[#F4F6FA] border border-[#E2E8F0] space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone={meta.badgeTone}>
                {event.isNonCgpa
                  ? `${meta.shortLabel} · 0 Credits`
                  : `Hackathon · ${event.credits ?? 0} cr`}
              </Badge>
              <Badge tone="navy">{event.clubName}</Badge>
              <Badge tone={seatsLeft > 0 ? 'teal' : 'danger'}>{seatsLeft} seats left</Badge>
            </div>
            <p className="text-xs text-[#64748B] flex flex-wrap items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#1D4ED8]" />
              {event.displayDate} · {event.time} · {event.venue}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Student Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InputField
              label="Full Name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter your full name"
              leftIcon={<User className="h-4 w-4" />}
              required
            />
            <InputField
              label="Registration Number"
              value={registrationNumber}
              onChange={(e) => {
                setRegistrationNumber(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter registration number"
              leftIcon={<Hash className="h-4 w-4" />}
              required
            />
            <div className="space-y-1.5">
              <label htmlFor="reg-dept" className="block text-sm font-medium text-[#0F172A]">
                Department<span className="text-red-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                <select
                  id="reg-dept"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                  required
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <InputField
              label="College Mail ID"
              type="email"
              value={collegeEmail}
              onChange={(e) => {
                setCollegeEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="name@university.edu"
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />
          </div>

          {/* Sub-Events Selection (shown when event contains sub-events) */}
          {subEvents.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F172A]">
                  <Layers className="h-4 w-4 text-[#1D4ED8]" />
                  Select Sub-Event(s)<span className="text-red-500">*</span>
                </label>
                <span className="text-xs text-[#64748B]">
                  {selectedSubEvents.length} selected
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {subEvents.map((sub) => {
                  const checked = selectedSubEvents.includes(sub.name);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => toggleSubEvent(sub.name)}
                      className={`text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${
                        checked
                          ? 'bg-[#EFF6FF] border-[#1D4ED8] shadow-xs'
                          : 'bg-white border-[#E2E8F0] hover:border-[#93C5FD]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                            : 'bg-white border-[#CBD5E1]'
                        }`}
                      >
                        {checked && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A] leading-snug">
                          {sub.name}
                        </p>
                        {sub.schedule && (
                          <p className="text-xs text-[#64748B] mt-0.5">{sub.schedule}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#E2E8F0]">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={seatsLeft === 0}>
              {seatsLeft === 0 ? 'Event Full' : 'Confirm Registration'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
