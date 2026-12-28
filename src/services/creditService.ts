import {
  CourseCreditProgram,
  CourseSubject,
  CreditHistoryEntry,
  CreditSummary,
  SemesterConfig,
  SemesterSummary,
  SubjectStatus,
} from '../types';

const PROGRAM_STORAGE_KEY = 'campussync_credit_program_v2';
const HISTORY_STORAGE_KEY = 'campussync_credit_history_v2';

// Empty initial program — configure real degree requirements via Admin Dashboard or backend API.
const DEFAULT_PROGRAM: CourseCreditProgram = {
  id: 'prog-unconfigured',
  courseName: '',
  department: '',
  academicYear: '',
  totalRequiredCredits: 0,
  updatedAt: '',
  updatedBy: '',
  semesters: [],
};

const DEFAULT_HISTORY: CreditHistoryEntry[] = [];

function safeParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / restricted storage errors
  }
}

function sanitizeNumber(value: number | undefined | null): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return 0;
  return value;
}

export function getCreditProgram(): CourseCreditProgram {
  const stored = safeParse<CourseCreditProgram | null>(PROGRAM_STORAGE_KEY, null);
  if (!stored || !Array.isArray(stored.semesters)) {
    return structuredClone(DEFAULT_PROGRAM);
  }
  return stored;
}

export function getCreditHistory(): CreditHistoryEntry[] {
  const stored = safeParse<CreditHistoryEntry[] | null>(HISTORY_STORAGE_KEY, null);
  if (!Array.isArray(stored)) return structuredClone(DEFAULT_HISTORY);
  return stored;
}

export function appendCreditHistory(entry: Omit<CreditHistoryEntry, 'id'>): CreditHistoryEntry[] {
  const current = getCreditHistory();
  const next: CreditHistoryEntry[] = [
    { ...entry, id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
    ...current,
  ].slice(0, 40);
  safeWrite(HISTORY_STORAGE_KEY, next);
  return next;
}

export function saveCreditProgram(
  program: CourseCreditProgram,
  actorName: string
): { ok: true; program: CourseCreditProgram; history: CreditHistoryEntry[] } | { ok: false; error: string } {
  const courseName = program.courseName?.trim() ?? '';
  const department = program.department?.trim() ?? '';
  const academicYear = program.academicYear?.trim() ?? '';
  const totalRequiredCredits = sanitizeNumber(Number(program.totalRequiredCredits));

  if (!courseName) {
    return { ok: false, error: 'Course name is required.' };
  }
  if (!department) {
    return { ok: false, error: 'Department is required.' };
  }
  if (!academicYear) {
    return { ok: false, error: 'Academic year is required.' };
  }

  const sanitizedSemesters: SemesterConfig[] = (program.semesters ?? []).map((sem, index) => ({
    ...sem,
    semesterNumber: Number.isFinite(sem.semesterNumber) ? sem.semesterNumber : index + 1,
    label: sem.label?.trim() || `Semester ${index + 1}`,
    academicTerm: sem.academicTerm?.trim() || `Term ${index + 1}`,
    requiredCredits: sanitizeNumber(Number(sem.requiredCredits)),
    subjects: (sem.subjects ?? []).map((sub) => ({
      ...sub,
      code: sub.code.trim().toUpperCase(),
      title: sub.title.trim(),
      credits: sanitizeNumber(Number(sub.credits)),
    })),
  }));

  const totalEarnedFromSubjects = sanitizedSemesters.reduce(
    (sum, sem) =>
      sum +
      sem.subjects
        .filter((s) => s.status === 'completed')
        .reduce((subSum, s) => subSum + s.credits, 0),
    0
  );

  if (totalRequiredCredits > 0 && totalEarnedFromSubjects > totalRequiredCredits) {
    return {
      ok: false,
      error: `Total required credits (${totalRequiredCredits}) cannot be lower than already earned credits (${totalEarnedFromSubjects}). Adjust required credits or subject statuses first.`,
    };
  }

  const updatedProgram: CourseCreditProgram = {
    ...program,
    courseName,
    department,
    academicYear,
    totalRequiredCredits,
    semesters: sanitizedSemesters,
    updatedAt: new Date().toISOString(),
    updatedBy: actorName || 'Administrator',
  };

  safeWrite(PROGRAM_STORAGE_KEY, updatedProgram);

  const history = appendCreditHistory({
    date: new Date().toISOString().split('T')[0],
    title: 'Course Credit Configuration Updated',
    subtitle: `${courseName} · ${academicYear} · Target ${totalRequiredCredits} credits by ${updatedProgram.updatedBy}`,
    type: 'config_updated',
  });

  return { ok: true, program: updatedProgram, history };
}

export function updateSubjectStatus(
  semesterNumber: number,
  subjectId: string,
  nextStatus: SubjectStatus,
  actorName: string
): { ok: true; program: CourseCreditProgram; history: CreditHistoryEntry[] } | { ok: false; error: string } {
  const program = getCreditProgram();
  let targetSubject: CourseSubject | null = null;
  let previousStatus: SubjectStatus | null = null;

  const updatedSemesters = program.semesters.map((sem) => {
    if (sem.semesterNumber !== semesterNumber) return sem;
    return {
      ...sem,
      subjects: sem.subjects.map((sub) => {
        if (sub.id !== subjectId) return sub;
        targetSubject = sub;
        previousStatus = sub.status;
        return {
          ...sub,
          status: nextStatus,
          completedDate:
            nextStatus === 'completed'
              ? sub.completedDate || new Date().toISOString().split('T')[0]
              : undefined,
          grade: nextStatus === 'completed' ? sub.grade || 'A' : undefined,
        };
      }),
    };
  });

  if (!targetSubject) {
    return { ok: false, error: 'Selected subject could not be found.' };
  }

  const rawEarned = updatedSemesters.reduce(
    (sum, sem) =>
      sum +
      sem.subjects
        .filter((s) => s.status === 'completed')
        .reduce((subSum, s) => subSum + sanitizeNumber(s.credits), 0),
    0
  );

  if (program.totalRequiredCredits > 0 && rawEarned > program.totalRequiredCredits) {
    return {
      ok: false,
      error: `Marking this subject completed would push earned credits (${rawEarned}) above the total course requirement (${program.totalRequiredCredits}).`,
    };
  }

  const updatedProgram: CourseCreditProgram = {
    ...program,
    semesters: updatedSemesters,
    updatedAt: new Date().toISOString(),
    updatedBy: actorName || 'Administrator',
  };

  safeWrite(PROGRAM_STORAGE_KEY, updatedProgram);

  const sub = targetSubject as CourseSubject;
  const delta =
    previousStatus !== 'completed' && nextStatus === 'completed'
      ? sub.credits
      : previousStatus === 'completed' && nextStatus !== 'completed'
        ? -sub.credits
        : 0;

  const history =
    delta !== 0
      ? appendCreditHistory({
          date: new Date().toISOString().split('T')[0],
          title: sub.title,
          subtitle: `Semester ${semesterNumber} · ${
            nextStatus === 'completed' ? 'Marked completed' : 'Status reverted to ' + nextStatus.replace('_', ' ')
          }`,
          semesterNumber,
          subjectCode: sub.code,
          creditsDelta: delta,
          type: delta > 0 ? 'credit_earned' : 'requirement_adjusted',
        })
      : getCreditHistory();

  return { ok: true, program: updatedProgram, history };
}

export function resetCreditData(): {
  program: CourseCreditProgram;
  history: CreditHistoryEntry[];
} {
  const program = structuredClone(DEFAULT_PROGRAM);
  const history = structuredClone(DEFAULT_HISTORY);
  safeWrite(PROGRAM_STORAGE_KEY, program);
  safeWrite(HISTORY_STORAGE_KEY, history);
  return { program, history };
}

/**
 * Pure dynamic calculation engine for Course Credit Tracking.
 * Safely handles zero-credit, missing-data, and earned > total overflow cases.
 */
export function calculateCreditSummary(program: CourseCreditProgram | null | undefined): CreditSummary {
  if (!program || !Array.isArray(program.semesters)) {
    return {
      totalRequiredCredits: 0,
      rawEarnedCredits: 0,
      earnedCredits: 0,
      remainingCredits: 0,
      progressPercent: 0,
      wasCapped: false,
      isUnconfigured: true,
      totalCompletedSubjects: 0,
      totalPendingSubjects: 0,
      totalInProgressSubjects: 0,
      semesterRequirementSum: 0,
      requirementMismatch: 0,
      semesters: [],
    };
  }

  const totalRequiredCredits = sanitizeNumber(program.totalRequiredCredits);

  let rawEarnedCredits = 0;
  let totalCompletedSubjects = 0;
  let totalPendingSubjects = 0;
  let totalInProgressSubjects = 0;
  let semesterRequirementSum = 0;

  const semesters: SemesterSummary[] = program.semesters.map((sem) => {
    const subjects = Array.isArray(sem.subjects) ? sem.subjects : [];
    const requiredCredits = sanitizeNumber(sem.requiredCredits);
    semesterRequirementSum += requiredCredits;

    const completedSubjects = subjects.filter((s) => s.status === 'completed');
    const inProgressSubjects = subjects.filter((s) => s.status === 'in_progress');
    const pendingSubjects = subjects.filter((s) => s.status !== 'completed');

    const semEarnedRaw = completedSubjects.reduce((sum, s) => sum + sanitizeNumber(s.credits), 0);
    const earnedCredits =
      requiredCredits > 0 ? Math.min(semEarnedRaw, requiredCredits) : semEarnedRaw;
    const inProgressCredits = inProgressSubjects.reduce(
      (sum, s) => sum + sanitizeNumber(s.credits),
      0
    );
    const pendingCredits = Math.max(0, requiredCredits - earnedCredits);
    const progressPercent =
      requiredCredits > 0
        ? Math.min(100, Math.round((earnedCredits / requiredCredits) * 1000) / 10)
        : 0;

    rawEarnedCredits += semEarnedRaw;
    totalCompletedSubjects += completedSubjects.length;
    totalInProgressSubjects += inProgressSubjects.length;
    totalPendingSubjects += subjects.filter((s) => s.status === 'pending').length;

    let status: SemesterSummary['status'] = 'pending';
    if (requiredCredits === 0) {
      status = 'unconfigured';
    } else if (earnedCredits >= requiredCredits) {
      status = 'completed';
    } else if (earnedCredits > 0 || inProgressCredits > 0) {
      status = 'in_progress';
    }

    return {
      semesterNumber: sem.semesterNumber,
      label: sem.label || `Semester ${sem.semesterNumber}`,
      academicTerm: sem.academicTerm || 'Scheduled',
      requiredCredits,
      earnedCredits,
      pendingCredits,
      inProgressCredits,
      progressPercent,
      completedSubjects,
      pendingSubjects,
      status,
    };
  });

  const isUnconfigured = totalRequiredCredits === 0;
  const wasCapped = !isUnconfigured && rawEarnedCredits > totalRequiredCredits;
  const earnedCredits = isUnconfigured
    ? 0
    : Math.min(Math.max(0, rawEarnedCredits), totalRequiredCredits);
  const remainingCredits = isUnconfigured ? 0 : Math.max(0, totalRequiredCredits - earnedCredits);
  const progressPercent = isUnconfigured
    ? 0
    : Math.min(100, Math.round((earnedCredits / totalRequiredCredits) * 1000) / 10);

  return {
    totalRequiredCredits,
    rawEarnedCredits,
    earnedCredits,
    remainingCredits,
    progressPercent,
    wasCapped,
    isUnconfigured,
    totalCompletedSubjects,
    totalPendingSubjects,
    totalInProgressSubjects,
    semesterRequirementSum,
    requirementMismatch: totalRequiredCredits - semesterRequirementSum,
    semesters,
  };
}
