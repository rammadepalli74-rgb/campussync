import { CampusEvent, EventCategory, EventGroup, SubEvent, UserAccount } from '../types';

const EVENTS_STORAGE_KEY = 'campussync_registered_events_data_v1';

export const MAX_HACKATHON_CREDITS = 10;

export type EventApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface EventRegistrant {
  userId: string;
  fullName: string;
  email: string;
  registrationNumber?: string;
  studentId?: string;
  collegeName?: string;
  collegeId?: string;
  department?: string;
  selectedSubEvents?: string[];
  registeredAt: string;
}

export interface RegisteredEventRecord {
  id: string;
  title: string;
  clubId: string;
  clubName: string;
  coordinatorEmail: string;
  category: EventCategory;
  eventGroup: EventGroup;
  credits: number;
  isNonCgpa: boolean;
  date: string;
  time: string;
  venue: string;
  description: string;
  capacity: number;
  status: EventApprovalStatus;
  submittedDate: string;
  reviewedAt?: string;
  reviewedBy?: string;
  subEvents: SubEvent[];
  registrants: EventRegistrant[];
}

export interface HackathonCreditSummary {
  rawHackathonCredits: number;
  earnedHackathonCredits: number;
  maxHackathonCredits: number;
  remainingHackathonCredits: number;
  progressPercent: number;
  limitReached: boolean;
  wasCapped: boolean;
  hackathonEventsCount: number;
}

export function getEventGroupMeta(group?: EventGroup): {
  label: string;
  shortLabel: string;
  isNonCgpa: boolean;
  badgeTone: 'teal' | 'primary' | 'neutral';
} {
  if (group === 'group_2') {
    return {
      label: 'Group 2 · Non-CGPA (0 Credits)',
      shortLabel: 'Group 2 · Non-CGPA',
      isNonCgpa: true,
      badgeTone: 'neutral',
    };
  }
  if (group === 'group_3') {
    return {
      label: 'Group 3 · Non-CGPA (0 Credits)',
      shortLabel: 'Group 3 · Non-CGPA',
      isNonCgpa: true,
      badgeTone: 'neutral',
    };
  }
  return {
    label: 'Hackathon · Credit-Eligible',
    shortLabel: 'Hackathon',
    isNonCgpa: false,
    badgeTone: 'primary',
  };
}

function normalizeRecord(rec: RegisteredEventRecord): RegisteredEventRecord {
  const group: EventGroup =
    rec.eventGroup === 'group_2' || rec.eventGroup === 'group_3' || rec.eventGroup === 'hackathon'
      ? rec.eventGroup
      : rec.category === 'Hackathon'
        ? 'hackathon'
        : 'group_2';
  const isNonCgpa = group !== 'hackathon';
  const credits = isNonCgpa
    ? 0
    : Math.min(
        MAX_HACKATHON_CREDITS,
        Math.max(0, Number.isFinite(Number(rec.credits)) ? Number(rec.credits) : 0)
      );
  return {
    ...rec,
    eventGroup: group,
    isNonCgpa,
    credits,
    subEvents: Array.isArray(rec.subEvents) ? rec.subEvents : [],
    registrants: Array.isArray(rec.registrants) ? rec.registrants : [],
  };
}

function readEvents(): RegisteredEventRecord[] {
  try {
    const raw = localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RegisteredEventRecord[];
    return Array.isArray(parsed) ? parsed.map(normalizeRecord) : [];
  } catch {
    return [];
  }
}

function writeEvents(events: RegisteredEventRecord[]): void {
  try {
    localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events));
  } catch {
    // ignore storage quota errors
  }
}

function formatDateParts(dateStr: string): {
  displayDate: string;
  monthShort: string;
  dayNumber: string;
} {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return {
      displayDate: dateStr || 'Date TBD',
      monthShort: 'TBD',
      dayNumber: '--',
    };
  }
  return {
    displayDate: parsed.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    monthShort: parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    dayNumber: String(parsed.getDate()).padStart(2, '0'),
  };
}

export function listRegisteredEvents(): RegisteredEventRecord[] {
  return readEvents();
}

export interface CreateEventPayload {
  title: string;
  clubId: string;
  clubName: string;
  coordinatorEmail: string;
  category: EventCategory;
  eventGroup: EventGroup;
  credits?: number;
  date: string;
  time: string;
  venue: string;
  description?: string;
  capacity: number;
  subEvents?: SubEvent[];
}

export function createEventProposal(
  payload: CreateEventPayload
): { ok: true; record: RegisteredEventRecord; records: RegisteredEventRecord[] } | { ok: false; error: string } {
  const title = payload.title.trim();
  const venue = payload.venue.trim();
  const time = payload.time.trim();
  const date = payload.date.trim();
  const capacity = Math.floor(Number(payload.capacity) || 0);
  const eventGroup: EventGroup =
    payload.eventGroup === 'group_2' || payload.eventGroup === 'group_3' || payload.eventGroup === 'hackathon'
      ? payload.eventGroup
      : 'group_2';
  const isNonCgpa = eventGroup !== 'hackathon';

  if (!title) return { ok: false, error: 'Event title is required.' };
  if (!date) return { ok: false, error: 'Event date is required.' };
  if (!time) return { ok: false, error: 'Event time window is required.' };
  if (!venue) return { ok: false, error: 'Event venue is required.' };
  if (capacity < 1) return { ok: false, error: 'Seat capacity must be at least 1.' };

  let credits = 0;
  if (!isNonCgpa) {
    const parsedCredits = Number(payload.credits ?? 0);
    if (!Number.isFinite(parsedCredits) || parsedCredits <= 0) {
      return { ok: false, error: 'Hackathon credits must be at least 1.' };
    }
    if (parsedCredits > MAX_HACKATHON_CREDITS) {
      return {
        ok: false,
        error: `Hackathon credits cannot exceed the maximum limit of ${MAX_HACKATHON_CREDITS}.`,
      };
    }
    credits = parsedCredits;
  }

  const record: RegisteredEventRecord = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    clubId: payload.clubId,
    clubName: payload.clubName,
    coordinatorEmail: payload.coordinatorEmail.trim().toLowerCase(),
    category: eventGroup === 'hackathon' ? 'Hackathon' : payload.category,
    eventGroup,
    credits,
    isNonCgpa,
    date,
    time,
    venue,
    description:
      payload.description?.trim() ||
      (isNonCgpa
        ? `Non-CGPA event (0 credits) organized by ${payload.clubName}.`
        : `Credit-eligible Hackathon (${credits} credits, max ${MAX_HACKATHON_CREDITS} total cap) organized by ${payload.clubName}.`),
    capacity,
    status: 'pending',
    submittedDate: new Date().toISOString().split('T')[0],
    subEvents: Array.isArray(payload.subEvents)
      ? payload.subEvents.filter((s) => s.name.trim().length > 0).map((s) => ({
          id: s.id || `sub-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: s.name.trim(),
          schedule: s.schedule?.trim() || undefined,
        }))
      : [],
    registrants: [],
  };

  const next = [record, ...readEvents()];
  writeEvents(next);
  return { ok: true, record, records: next };
}

export function updateEventApprovalStatus(
  eventId: string,
  status: EventApprovalStatus,
  reviewerName: string
): { ok: true; record: RegisteredEventRecord; records: RegisteredEventRecord[] } | { ok: false; error: string } {
  const existing = readEvents();
  let updated: RegisteredEventRecord | null = null;

  const next = existing.map((ev) => {
    if (ev.id !== eventId) return ev;
    updated = {
      ...ev,
      status,
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewerName || 'Administrator',
    };
    return updated;
  });

  if (!updated) return { ok: false, error: 'Event record not found.' };

  writeEvents(next);
  return { ok: true, record: updated, records: next };
}

export function toggleStudentEventRegistration(
  eventId: string,
  user: UserAccount
):
  | { ok: true; action: 'registered' | 'cancelled'; record: RegisteredEventRecord; records: RegisteredEventRecord[] }
  | { ok: false; error: string } {
  const existing = readEvents();
  const target = existing.find((ev) => ev.id === eventId);

  if (!target) {
    return { ok: false, error: 'Event could not be found.' };
  }
  if (target.status !== 'approved') {
    return {
      ok: false,
      error: 'Registration is only available for Administrator-approved events.',
    };
  }

  const alreadyRegistered = target.registrants.some((r) => r.userId === user.id);

  if (!alreadyRegistered && target.registrants.length >= target.capacity) {
    return { ok: false, error: 'This event has reached full seat capacity.' };
  }

  const nextRegistrants: EventRegistrant[] = alreadyRegistered
    ? target.registrants.filter((r) => r.userId !== user.id)
    : [
        ...target.registrants,
        {
          userId: user.id,
          fullName: user.fullName,
          email: user.email,
          studentId: user.studentId,
          collegeName: user.collegeName,
          collegeId: user.collegeId,
          department: user.department,
          registeredAt: new Date().toISOString(),
        },
      ];

  const updated: RegisteredEventRecord = {
    ...target,
    registrants: nextRegistrants,
  };

  const next = existing.map((ev) => (ev.id === eventId ? updated : ev));
  writeEvents(next);

  return {
    ok: true,
    action: alreadyRegistered ? 'cancelled' : 'registered',
    record: updated,
    records: next,
  };
}

export interface StudentRegistrationDetails {
  fullName: string;
  registrationNumber: string;
  department: string;
  collegeEmail: string;
  selectedSubEvents: string[];
}

export function registerStudentWithDetails(
  eventId: string,
  user: UserAccount,
  details: StudentRegistrationDetails
):
  | { ok: true; record: RegisteredEventRecord; records: RegisteredEventRecord[] }
  | { ok: false; error: string } {
  const existing = readEvents();
  const target = existing.find((ev) => ev.id === eventId);

  if (!target) return { ok: false, error: 'Event could not be found.' };
  if (target.status !== 'approved') {
    return { ok: false, error: 'Registration is only available for approved events.' };
  }
  if (target.registrants.some((r) => r.userId === user.id)) {
    return { ok: false, error: 'You are already registered for this event.' };
  }
  if (target.registrants.length >= target.capacity) {
    return { ok: false, error: 'This event has reached full seat capacity.' };
  }

  const fullName = details.fullName.trim();
  const registrationNumber = details.registrationNumber.trim();
  const department = details.department.trim();
  const collegeEmail = details.collegeEmail.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (fullName.length < 2) return { ok: false, error: 'Please enter your full name.' };
  if (registrationNumber.length < 2) {
    return { ok: false, error: 'Please enter your registration number.' };
  }
  if (!department) return { ok: false, error: 'Please select your department.' };
  if (!emailRegex.test(collegeEmail)) {
    return { ok: false, error: 'Please enter a valid college email ID.' };
  }
  if (target.subEvents.length > 0 && details.selectedSubEvents.length === 0) {
    return { ok: false, error: 'Please select at least one sub-event to continue.' };
  }

  const registrant: EventRegistrant = {
    userId: user.id,
    fullName,
    email: collegeEmail,
    registrationNumber,
    studentId: user.studentId || registrationNumber,
    collegeName: user.collegeName,
    collegeId: user.collegeId,
    department,
    selectedSubEvents: target.subEvents.length > 0 ? details.selectedSubEvents : [],
    registeredAt: new Date().toISOString(),
  };

  const updated: RegisteredEventRecord = {
    ...target,
    registrants: [...target.registrants, registrant],
  };

  const next = existing.map((ev) => (ev.id === eventId ? updated : ev));
  writeEvents(next);
  return { ok: true, record: updated, records: next };
}

export function cancelStudentEventRegistration(
  eventId: string,
  userId: string
):
  | { ok: true; record: RegisteredEventRecord; records: RegisteredEventRecord[] }
  | { ok: false; error: string } {
  const existing = readEvents();
  const target = existing.find((ev) => ev.id === eventId);
  if (!target) return { ok: false, error: 'Event not found.' };

  const updated: RegisteredEventRecord = {
    ...target,
    registrants: target.registrants.filter((r) => r.userId !== userId),
  };
  const next = existing.map((ev) => (ev.id === eventId ? updated : ev));
  writeEvents(next);
  return { ok: true, record: updated, records: next };
}

export function updateEventSubEvents(
  eventId: string,
  subEvents: SubEvent[]
):
  | { ok: true; record: RegisteredEventRecord; records: RegisteredEventRecord[] }
  | { ok: false; error: string } {
  const existing = readEvents();
  let updated: RegisteredEventRecord | null = null;
  const cleaned = subEvents
    .filter((s) => s.name.trim().length > 0)
    .map((s) => ({
      id: s.id || `sub-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: s.name.trim(),
      schedule: s.schedule?.trim() || undefined,
    }));

  const next = existing.map((ev) => {
    if (ev.id !== eventId) return ev;
    updated = { ...ev, subEvents: cleaned };
    return updated;
  });

  if (!updated) return { ok: false, error: 'Event not found.' };
  writeEvents(next);
  return { ok: true, record: updated, records: next };
}

export function deleteEventRecord(eventId: string): RegisteredEventRecord[] {
  const next = readEvents().filter((ev) => ev.id !== eventId);
  writeEvents(next);
  return next;
}

/**
 * Dynamically calculates a student's hackathon credit progress with a strict 10-credit cap.
 * Group 2 and Group 3 (Non-CGPA) events are strictly excluded (always 0 credits).
 */
export function calculateStudentHackathonCredits(
  events: RegisteredEventRecord[],
  userId?: string | null
): HackathonCreditSummary {
  if (!userId || !Array.isArray(events)) {
    return {
      rawHackathonCredits: 0,
      earnedHackathonCredits: 0,
      maxHackathonCredits: MAX_HACKATHON_CREDITS,
      remainingHackathonCredits: MAX_HACKATHON_CREDITS,
      progressPercent: 0,
      limitReached: false,
      wasCapped: false,
      hackathonEventsCount: 0,
    };
  }

  const eligible = events.filter(
    (ev) =>
      ev.status === 'approved' &&
      ev.eventGroup === 'hackathon' &&
      !ev.isNonCgpa &&
      ev.registrants.some((r) => r.userId === userId)
  );

  const rawHackathonCredits = eligible.reduce(
    (sum, ev) => sum + (Number.isFinite(ev.credits) && ev.credits > 0 ? ev.credits : 0),
    0
  );
  const wasCapped = rawHackathonCredits > MAX_HACKATHON_CREDITS;
  const earnedHackathonCredits = Math.min(MAX_HACKATHON_CREDITS, Math.max(0, rawHackathonCredits));
  const remainingHackathonCredits = Math.max(0, MAX_HACKATHON_CREDITS - earnedHackathonCredits);
  const progressPercent = Math.min(
    100,
    Math.round((earnedHackathonCredits / MAX_HACKATHON_CREDITS) * 1000) / 10
  );

  return {
    rawHackathonCredits,
    earnedHackathonCredits,
    maxHackathonCredits: MAX_HACKATHON_CREDITS,
    remainingHackathonCredits,
    progressPercent,
    limitReached: earnedHackathonCredits >= MAX_HACKATHON_CREDITS,
    wasCapped,
    hackathonEventsCount: eligible.length,
  };
}

export function toPublicEvent(record: RegisteredEventRecord): CampusEvent {
  const { displayDate, monthShort, dayNumber } = formatDateParts(record.date);
  const groupMeta = getEventGroupMeta(record.eventGroup);

  return {
    id: record.id,
    title: record.title,
    clubId: record.clubId,
    clubName: record.clubName,
    category: record.category,
    date: record.date,
    displayDate,
    monthShort,
    dayNumber,
    time: record.time,
    venue: record.venue,
    description: record.description,
    fullAgenda: [
      `${record.time} — ${record.title}`,
      `Venue: ${record.venue}`,
      `Organized by ${record.clubName}`,
      record.isNonCgpa
        ? `${groupMeta.label} (Does not count toward degree CGPA or hackathon credits)`
        : `Hackathon Credits: ${record.credits} cr (Max ${MAX_HACKATHON_CREDITS} credit cap)`,
    ],
    capacity: record.capacity,
    registeredCount: record.registrants.length,
    isFeatured: true,
    registrationOpen:
      record.status === 'approved' && record.registrants.length < record.capacity,
    speakerOrHost: record.clubName,
    accentGradient: record.isNonCgpa
      ? 'from-[#162B52] to-[#0F1F3D]'
      : 'from-[#0F1F3D] to-[#1D4ED8]',
    tags: [
      record.isNonCgpa ? `${groupMeta.shortLabel} · 0 cr` : `Hackathon · ${record.credits} cr`,
      record.clubName,
    ],
    eventGroup: record.eventGroup,
    credits: record.credits,
    isNonCgpa: record.isNonCgpa,
    subEvents: record.subEvents,
  };
}
