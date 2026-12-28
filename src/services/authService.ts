import { PortalSessionControls, RegisterableRole, UserAccount, UserRole } from '../types';

const USERS_STORAGE_KEY = 'campussync_users_v2';
const SESSION_STORAGE_KEY = 'campussync_session_v2';
const PORTAL_CONTROLS_KEY = 'campussync_portal_controls_v1';

interface StoredUser extends UserAccount {
  password: string;
}

// Primary provisioned Administrator account (frontend-only prototype;
// move credential verification to a backend/Firebase Auth before production deployment).
const PROVISIONED_ADMINS: StoredUser[] = [
  {
    id: 'usr-admin-primary',
    fullName: 'Administrator',
    email: 'teja74@gmail.com',
    password: 'Teja@1234',
    role: 'admin',
    department: 'Administration',
    joinedDate: new Date().toISOString().split('T')[0],
    status: 'active',
  },
];

const DEFAULT_PORTAL_CONTROLS: PortalSessionControls = {
  studentLoginEnabled: true,
  coordinatorLoginEnabled: true,
  studentRegistrationEnabled: true,
  coordinatorRegistrationEnabled: true,
};

function ensureProvisionedAdmins(users: StoredUser[]): StoredUser[] {
  const existingEmails = new Set(users.map((u) => u.email.toLowerCase()));
  const missingAdmins = PROVISIONED_ADMINS.filter(
    (admin) => !existingEmails.has(admin.email.toLowerCase())
  );
  return [...missingAdmins, ...users];
}

function readUsers(): StoredUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return ensureProvisionedAdmins([]);
    const parsed = JSON.parse(raw) as StoredUser[];
    if (!Array.isArray(parsed)) return ensureProvisionedAdmins([]);
    return ensureProvisionedAdmins(parsed);
  } catch {
    return ensureProvisionedAdmins([]);
  }
}

function writeUsers(users: StoredUser[]): void {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore storage quota errors in restricted modes
  }
}

function stripPassword(user: StoredUser): UserAccount {
  const { password: _password, ...safeUser } = user;
  return {
    ...safeUser,
    status: safeUser.status ?? 'active',
  };
}

export function getPortalControls(): PortalSessionControls {
  try {
    const raw = localStorage.getItem(PORTAL_CONTROLS_KEY);
    if (!raw) return { ...DEFAULT_PORTAL_CONTROLS };
    const parsed = JSON.parse(raw) as Partial<PortalSessionControls>;
    return {
      studentLoginEnabled: parsed.studentLoginEnabled ?? true,
      coordinatorLoginEnabled: parsed.coordinatorLoginEnabled ?? true,
      studentRegistrationEnabled: parsed.studentRegistrationEnabled ?? true,
      coordinatorRegistrationEnabled: parsed.coordinatorRegistrationEnabled ?? true,
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return { ...DEFAULT_PORTAL_CONTROLS };
  }
}

export function savePortalControls(next: PortalSessionControls): PortalSessionControls {
  const updated: PortalSessionControls = {
    ...next,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(PORTAL_CONTROLS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function listManagedAccounts(): UserAccount[] {
  return readUsers()
    .filter((u) => u.role !== 'admin')
    .map(stripPassword);
}

export function toggleUserAccountStatus(
  userId: string
): { ok: true; users: UserAccount[]; updated: UserAccount } | { ok: false; error: string } {
  const users = readUsers();
  let updated: StoredUser | null = null;

  const nextUsers = users.map((u) => {
    if (u.id !== userId) return u;
    if (u.role === 'admin') return u;
    const nextStatus: 'active' | 'suspended' =
      (u.status ?? 'active') === 'active' ? 'suspended' : 'active';
    updated = { ...u, status: nextStatus };
    return updated;
  });

  if (!updated) {
    return { ok: false, error: 'Account not found or cannot be modified.' };
  }

  writeUsers(nextUsers);

  // If the suspended user currently holds the active session, clear it
  const current = getCurrentUser();
  if (current && current.id === userId && (updated as StoredUser).status === 'suspended') {
    logoutUser();
  }

  return {
    ok: true,
    users: nextUsers.filter((u) => u.role !== 'admin').map(stripPassword),
    updated: stripPassword(updated),
  };
}

export function deleteUserAccount(
  userId: string
): { ok: true; users: UserAccount[] } | { ok: false; error: string } {
  const users = readUsers();
  const target = users.find((u) => u.id === userId);
  if (!target) return { ok: false, error: 'Account not found.' };
  if (target.role === 'admin') {
    return { ok: false, error: 'Administrator accounts cannot be deleted.' };
  }

  const nextUsers = users.filter((u) => u.id !== userId);
  writeUsers(nextUsers);

  const current = getCurrentUser();
  if (current && current.id === userId) {
    logoutUser();
  }

  return {
    ok: true,
    users: nextUsers.filter((u) => u.role !== 'admin').map(stripPassword),
  };
}

export function getCurrentUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserAccount;
    // Re-check whether account is still active and not paused by admin
    if (parsed.role !== 'admin') {
      const users = readUsers();
      const matched = users.find((u) => u.id === parsed.id);
      if (!matched || (matched.status ?? 'active') === 'suspended') {
        logoutUser();
        return null;
      }
      const controls = getPortalControls();
      if (parsed.role === 'student' && !controls.studentLoginEnabled) {
        return null;
      }
      if (parsed.role === 'coordinator' && !controls.coordinatorLoginEnabled) {
        return null;
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function loginUser(
  email: string,
  password: string,
  role: UserRole
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const controls = getPortalControls();
  if (role === 'student' && !controls.studentLoginEnabled) {
    return {
      ok: false,
      error: 'Student Portal logins are currently paused by the Administrator.',
    };
  }
  if (role === 'coordinator' && !controls.coordinatorLoginEnabled) {
    return {
      ok: false,
      error: 'Club Coordinator Portal logins are currently paused by the Administrator.',
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();
  const matched = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!matched) {
    return {
      ok: false,
      error:
        role === 'admin'
          ? 'Invalid administrator email or account not provisioned.'
          : 'No account found with this email address. Please register first.',
    };
  }

  if (matched.role !== role) {
    const roleLabel =
      matched.role === 'admin'
        ? 'Administrator'
        : matched.role === 'coordinator'
          ? 'Club Coordinator'
          : 'Student';
    return {
      ok: false,
      error: `This email is registered under the ${roleLabel} role. Please use the ${roleLabel} portal to sign in.`,
    };
  }

  if ((matched.status ?? 'active') === 'suspended') {
    return {
      ok: false,
      error: 'This account has been suspended by the Administrator. Please contact support.',
    };
  }

  if (matched.password !== password) {
    return { ok: false, error: 'Incorrect password. Please double-check and try again.' };
  }

  const nowIso = new Date().toISOString();
  const updatedRecord: StoredUser = {
    ...matched,
    lastLoginAt: nowIso,
    status: matched.status ?? 'active',
  };

  if (matched.role !== 'admin') {
    writeUsers(users.map((u) => (u.id === matched.id ? updatedRecord : u)));
  }

  const safeUser = stripPassword(updatedRecord);
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
  } catch {
    // ignore
  }
  return { ok: true, user: safeUser };
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  role: RegisterableRole;
  department: string;
  studentId?: string;
  collegeName?: string;
  collegeId?: string;
  yearOfStudy?: string;
  clubName?: string;
}

export function registerUser(
  payload: RegisterPayload
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  // Defense-in-depth: public registration only permits student and coordinator accounts
  if (payload.role !== 'student' && payload.role !== 'coordinator') {
    return {
      ok: false,
      error: 'Administrator accounts cannot be created through public registration.',
    };
  }

  const controls = getPortalControls();
  if (payload.role === 'student' && !controls.studentRegistrationEnabled) {
    return {
      ok: false,
      error: 'New student registrations are currently paused by the Administrator.',
    };
  }
  if (payload.role === 'coordinator' && !controls.coordinatorRegistrationEnabled) {
    return {
      ok: false,
      error: 'New club coordinator registrations are currently paused by the Administrator.',
    };
  }

  const normalizedEmail = payload.email.trim().toLowerCase();
  const users = readUsers();

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return { ok: false, error: 'An account with this university email already exists.' };
  }

  const newUser: StoredUser = {
    id: `usr-${Date.now()}`,
    fullName: payload.fullName.trim(),
    email: normalizedEmail,
    password: payload.password,
    role: payload.role,
    department: payload.department,
    studentId: payload.studentId?.trim() || undefined,
    collegeName: payload.collegeName?.trim() || undefined,
    collegeId: payload.collegeId?.trim() || undefined,
    yearOfStudy: payload.yearOfStudy || undefined,
    clubName: payload.clubName?.trim() || undefined,
    joinedDate: new Date().toISOString().split('T')[0],
    status: 'active',
    lastLoginAt: new Date().toISOString(),
  };

  writeUsers([...users, newUser]);

  const safeUser = stripPassword(newUser);
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
  } catch {
    // ignore
  }

  return { ok: true, user: safeUser };
}

export function requestPasswordReset(
  email: string
): { ok: true; message: string } | { ok: false; error: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(normalizedEmail)) {
    return { ok: false, error: 'Please enter a valid university email address.' };
  }

  return {
    ok: true,
    message: `If an account is associated with ${normalizedEmail}, a password reset link will be sent once email delivery is connected.`,
  };
}

export function logoutUser(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'coordinator':
      return 'Club Coordinator';
    case 'student':
      return 'Student';
  }
}
