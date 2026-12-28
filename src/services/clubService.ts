import { Club, ClubCategory } from '../types';

const CLUBS_STORAGE_KEY = 'campussync_registered_clubs_v1';

export type ClubApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface RegisteredClubRecord {
  id: string;
  clubName: string;
  shortName: string;
  category: ClubCategory;
  description: string;
  department: string;
  coordinatorId?: string;
  coordinatorName: string;
  coordinatorEmail: string;
  meetingSchedule: string;
  venue: string;
  expectedMembers: number;
  status: ClubApprovalStatus;
  submittedDate: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

function makeShortName(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && w.toLowerCase() !== 'of' && w.toLowerCase() !== 'and');
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0].toUpperCase())
      .join('');
  }
  return name.trim().slice(0, 3).toUpperCase() || 'CLB';
}

function readRecords(): RegisteredClubRecord[] {
  try {
    const raw = localStorage.getItem(CLUBS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RegisteredClubRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRecords(records: RegisteredClubRecord[]): void {
  try {
    localStorage.setItem(CLUBS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage quota errors
  }
}

export function listRegisteredClubs(): RegisteredClubRecord[] {
  return readRecords();
}

export interface CreateClubPayload {
  clubName: string;
  category?: ClubCategory;
  description?: string;
  department: string;
  coordinatorId?: string;
  coordinatorName: string;
  coordinatorEmail: string;
  meetingSchedule?: string;
  venue?: string;
  expectedMembers?: number;
}

export function registerClubProposal(
  payload: CreateClubPayload
): { ok: true; record: RegisteredClubRecord; records: RegisteredClubRecord[] } | { ok: false; error: string } {
  const cleanName = payload.clubName.trim();
  if (cleanName.length < 2) {
    return { ok: false, error: 'Club name must be at least 2 characters.' };
  }

  const existing = readRecords();
  const duplicate = existing.find(
    (c) =>
      c.clubName.toLowerCase() === cleanName.toLowerCase() &&
      c.coordinatorEmail.toLowerCase() === payload.coordinatorEmail.trim().toLowerCase()
  );

  if (duplicate) {
    return { ok: true, record: duplicate, records: existing };
  }

  const record: RegisteredClubRecord = {
    id: `clb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    clubName: cleanName,
    shortName: makeShortName(cleanName),
    category: payload.category || 'Technology',
    description:
      payload.description?.trim() || 'Club proposal submitted for administrator review.',
    department: payload.department.trim() || 'General',
    coordinatorId: payload.coordinatorId,
    coordinatorName: payload.coordinatorName.trim(),
    coordinatorEmail: payload.coordinatorEmail.trim().toLowerCase(),
    meetingSchedule: payload.meetingSchedule?.trim() || 'To be announced',
    venue: payload.venue?.trim() || 'To be assigned',
    expectedMembers:
      typeof payload.expectedMembers === 'number' && Number.isFinite(payload.expectedMembers)
        ? Math.max(0, payload.expectedMembers)
        : 0,
    status: 'pending',
    submittedDate: new Date().toISOString().split('T')[0],
  };

  const next = [record, ...existing];
  writeRecords(next);
  return { ok: true, record, records: next };
}

export function updateClubApprovalStatus(
  clubId: string,
  status: ClubApprovalStatus,
  reviewerName: string,
  rejectionReason?: string
): { ok: true; record: RegisteredClubRecord; records: RegisteredClubRecord[] } | { ok: false; error: string } {
  const existing = readRecords();
  let updated: RegisteredClubRecord | null = null;

  const next = existing.map((rec) => {
    if (rec.id !== clubId) return rec;
    updated = {
      ...rec,
      status,
      reviewedAt: new Date().toISOString(),
      reviewedBy: reviewerName || 'Administrator',
      rejectionReason: status === 'rejected' ? rejectionReason?.trim() || undefined : undefined,
    };
    return updated;
  });

  if (!updated) {
    return { ok: false, error: 'Club record not found.' };
  }

  writeRecords(next);
  return { ok: true, record: updated, records: next };
}

export function updateClubRecordDetails(
  clubId: string,
  updates: Partial<
    Pick<
      RegisteredClubRecord,
      'clubName' | 'category' | 'description' | 'meetingSchedule' | 'venue' | 'expectedMembers'
    >
  >
): { ok: true; record: RegisteredClubRecord; records: RegisteredClubRecord[] } | { ok: false; error: string } {
  const existing = readRecords();
  let updated: RegisteredClubRecord | null = null;

  const next = existing.map((rec) => {
    if (rec.id !== clubId) return rec;
    const nextName = updates.clubName?.trim() || rec.clubName;
    updated = {
      ...rec,
      ...updates,
      clubName: nextName,
      shortName: makeShortName(nextName),
      expectedMembers:
        updates.expectedMembers !== undefined
          ? Math.max(0, Number(updates.expectedMembers) || 0)
          : rec.expectedMembers,
    };
    return updated;
  });

  if (!updated) {
    return { ok: false, error: 'Club record not found.' };
  }

  writeRecords(next);
  return { ok: true, record: updated, records: next };
}

export function deleteClubRecord(clubId: string): RegisteredClubRecord[] {
  const next = readRecords().filter((c) => c.id !== clubId);
  writeRecords(next);
  return next;
}

export function toPublicClub(record: RegisteredClubRecord): Club {
  return {
    id: record.id,
    name: record.clubName,
    shortName: record.shortName,
    category: record.category,
    tagline: record.description.slice(0, 120),
    description: record.description,
    membersCount: record.expectedMembers,
    upcomingEventsCount: 0,
    meetingSchedule: record.meetingSchedule,
    venue: record.venue,
    coordinator: record.coordinatorName,
    coordinatorEmail: record.coordinatorEmail,
    president: record.coordinatorName,
    foundedYear: new Date(record.submittedDate).getFullYear() || new Date().getFullYear(),
    accentGradient: 'from-[#0F1F3D] to-[#1D4ED8]',
    badgeColor: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]',
    highlights: [`Approved by ${record.reviewedBy || 'Administrator'}`, `Department: ${record.department}`],
    tags: [record.category, record.department],
    isFeatured: true,
    openForRecruitment: true,
  };
}
