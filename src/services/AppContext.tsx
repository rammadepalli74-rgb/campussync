import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import {
  CampusEvent,
  Club,
  CourseCreditProgram,
  CreditHistoryEntry,
  CreditSummary,
  SubEvent,
  SubjectStatus,
  ToastMessage,
  UserAccount,
} from '../types';
import { getCurrentUser, logoutUser } from './authService';
import {
  ClubApprovalStatus,
  CreateClubPayload,
  RegisteredClubRecord,
  deleteClubRecord,
  listRegisteredClubs,
  registerClubProposal,
  toPublicClub,
  updateClubApprovalStatus,
  updateClubRecordDetails,
} from './clubService';
import {
  CreateEventPayload,
  EventApprovalStatus,
  HackathonCreditSummary,
  RegisteredEventRecord,
  StudentRegistrationDetails,
  calculateStudentHackathonCredits,
  cancelStudentEventRegistration,
  createEventProposal,
  deleteEventRecord,
  listRegisteredEvents,
  registerStudentWithDetails,
  toPublicEvent,
  toggleStudentEventRegistration,
  updateEventApprovalStatus,
  updateEventSubEvents,
} from './eventService';
import {
  calculateCreditSummary,
  getCreditHistory,
  getCreditProgram,
  resetCreditData,
  saveCreditProgram,
  updateSubjectStatus,
} from './creditService';

const JOINED_CLUBS_KEY = 'campussync_joined_clubs_v1';
const REGISTERED_EVENTS_KEY = 'campussync_registered_events_v1';

interface AppContextValue {
  user: UserAccount | null;
  setUser: (user: UserAccount | null) => void;
  signOut: () => void;
  joinedClubIds: string[];
  toggleJoinClub: (clubId: string, clubName: string) => void;
  registeredEventIds: string[];
  toggleEventRsvp: (eventId: string, eventTitle: string) => void;
  creditProgram: CourseCreditProgram;
  creditSummary: CreditSummary;
  creditHistory: CreditHistoryEntry[];
  saveProgramConfig: (
    nextProgram: CourseCreditProgram
  ) => { ok: true } | { ok: false; error: string };
  changeSubjectStatus: (
    semesterNumber: number,
    subjectId: string,
    nextStatus: SubjectStatus
  ) => { ok: true } | { ok: false; error: string };
  resetProgramConfig: () => void;
  registeredClubs: RegisteredClubRecord[];
  approvedClubs: Club[];
  refreshClubs: () => void;
  submitClubRegistration: (
    payload: CreateClubPayload
  ) => { ok: true; record: RegisteredClubRecord } | { ok: false; error: string };
  reviewClubRegistration: (
    clubId: string,
    status: ClubApprovalStatus,
    rejectionReason?: string
  ) => { ok: true } | { ok: false; error: string };
  editClubDetails: (
    clubId: string,
    updates: Partial<
      Pick<
        RegisteredClubRecord,
        'clubName' | 'category' | 'description' | 'meetingSchedule' | 'venue' | 'expectedMembers'
      >
    >
  ) => { ok: true } | { ok: false; error: string };
  removeClubRecord: (clubId: string) => void;
  registeredEvents: RegisteredEventRecord[];
  approvedEvents: CampusEvent[];
  hackathonCreditSummary: HackathonCreditSummary;
  refreshEvents: () => void;
  submitEventProposal: (
    payload: CreateEventPayload
  ) => { ok: true; record: RegisteredEventRecord } | { ok: false; error: string };
  reviewEventProposal: (
    eventId: string,
    status: EventApprovalStatus
  ) => { ok: true } | { ok: false; error: string };
  removeEventProposal: (eventId: string) => void;
  submitEventRegistration: (
    eventId: string,
    details: StudentRegistrationDetails
  ) => { ok: true } | { ok: false; error: string };
  cancelEventRegistration: (eventId: string, eventTitle: string) => void;
  saveEventSubEvents: (
    eventId: string,
    subEvents: SubEvent[]
  ) => { ok: true } | { ok: false; error: string };
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function readIdList(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeIdList(key: string, ids: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserAccount | null>(() => getCurrentUser());
  const [joinedClubIds, setJoinedClubIds] = useState<string[]>(() => readIdList(JOINED_CLUBS_KEY));
  const [registeredEventIds, setRegisteredEventIds] = useState<string[]>(() =>
    readIdList(REGISTERED_EVENTS_KEY)
  );
  const [creditProgram, setCreditProgram] = useState<CourseCreditProgram>(() => getCreditProgram());
  const [creditHistory, setCreditHistory] = useState<CreditHistoryEntry[]>(() => getCreditHistory());
  const [registeredClubs, setRegisteredClubs] = useState<RegisteredClubRecord[]>(() =>
    listRegisteredClubs()
  );
  const [registeredEvents, setRegisteredEvents] = useState<RegisteredEventRecord[]>(() =>
    listRegisteredEvents()
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const creditSummary = useMemo(() => calculateCreditSummary(creditProgram), [creditProgram]);
  const approvedClubs = useMemo(
    () => registeredClubs.filter((c) => c.status === 'approved').map(toPublicClub),
    [registeredClubs]
  );
  const approvedEvents = useMemo(
    () => registeredEvents.filter((e) => e.status === 'approved').map(toPublicEvent),
    [registeredEvents]
  );
  const hackathonCreditSummary = useMemo(
    () => calculateStudentHackathonCredits(registeredEvents, user?.id),
    [registeredEvents, user?.id]
  );
  const userRegisteredEventIds = useMemo(() => {
    if (!user) return registeredEventIds;
    return registeredEvents
      .filter((ev) => ev.registrants.some((r) => r.userId === user.id))
      .map((ev) => ev.id);
  }, [registeredEvents, user, registeredEventIds]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const setUser = useCallback((nextUser: UserAccount | null) => {
    setUserState(nextUser);
  }, []);

  const signOut = useCallback(() => {
    logoutUser();
    setUserState(null);
    addToast('Signed out', 'You have been safely signed out of CampusSync.', 'info');
  }, [addToast]);

  const toggleJoinClub = useCallback(
    (clubId: string, clubName: string) => {
      setJoinedClubIds((prev) => {
        const alreadyJoined = prev.includes(clubId);
        const next = alreadyJoined ? prev.filter((id) => id !== clubId) : [...prev, clubId];
        writeIdList(JOINED_CLUBS_KEY, next);
        if (alreadyJoined) {
          addToast('Membership withdrawn', `You left ${clubName}.`, 'info');
        } else {
          addToast(
            'Join request submitted',
            `You are now listed as interested in ${clubName}. Check meeting times to attend!`,
            'success'
          );
        }
        return next;
      });
    },
    [addToast]
  );

  const toggleEventRsvp = useCallback(
    (eventId: string, eventTitle: string) => {
      if (!user) {
        addToast(
          'Sign in required',
          'Please sign in through the Student Portal to register for events.',
          'warning'
        );
        return;
      }

      const result = toggleStudentEventRegistration(eventId, user);
      if (!result.ok) {
        addToast('Registration unavailable', result.error, 'warning');
        return;
      }

      setRegisteredEvents(result.records);
      setRegisteredEventIds((prev) => {
        const next =
          result.action === 'cancelled'
            ? prev.filter((id) => id !== eventId)
            : prev.includes(eventId)
              ? prev
              : [...prev, eventId];
        writeIdList(REGISTERED_EVENTS_KEY, next);
        return next;
      });

      if (result.action === 'cancelled') {
        addToast('Registration cancelled', `Your registration for ${eventTitle} was removed.`, 'info');
      } else {
        addToast(
          'Registered for event!',
          `Your seat is confirmed for ${eventTitle}.`,
          'success'
        );
      }
    },
    [user, addToast]
  );

  const saveProgramConfig = useCallback(
    (nextProgram: CourseCreditProgram): { ok: true } | { ok: false; error: string } => {
      const result = saveCreditProgram(nextProgram, user?.fullName || 'Administrator');
      if (!result.ok) return result;
      setCreditProgram(result.program);
      setCreditHistory(result.history);
      addToast(
        'Course credit plan saved',
        `${result.program.courseName} updated (${result.program.totalRequiredCredits} required credits).`,
        'success'
      );
      return { ok: true };
    },
    [user?.fullName, addToast]
  );

  const changeSubjectStatus = useCallback(
    (
      semesterNumber: number,
      subjectId: string,
      nextStatus: SubjectStatus
    ): { ok: true } | { ok: false; error: string } => {
      const result = updateSubjectStatus(
        semesterNumber,
        subjectId,
        nextStatus,
        user?.fullName || 'Administrator'
      );
      if (!result.ok) return result;
      setCreditProgram(result.program);
      setCreditHistory(result.history);
      addToast('Subject status updated', 'Credit summary recalculated automatically.', 'success');
      return { ok: true };
    },
    [user?.fullName, addToast]
  );

  const resetProgramConfig = useCallback(() => {
    const defaults = resetCreditData();
    setCreditProgram(defaults.program);
    setCreditHistory(defaults.history);
    addToast('Defaults restored', 'Course credit structure reset to the default program.', 'info');
  }, [addToast]);

  const refreshClubs = useCallback(() => {
    setRegisteredClubs(listRegisteredClubs());
  }, []);

  const submitClubRegistration = useCallback(
    (
      payload: CreateClubPayload
    ): { ok: true; record: RegisteredClubRecord } | { ok: false; error: string } => {
      const result = registerClubProposal(payload);
      if (!result.ok) return result;
      setRegisteredClubs(result.records);
      return { ok: true, record: result.record };
    },
    []
  );

  const reviewClubRegistration = useCallback(
    (
      clubId: string,
      status: ClubApprovalStatus,
      rejectionReason?: string
    ): { ok: true } | { ok: false; error: string } => {
      const result = updateClubApprovalStatus(
        clubId,
        status,
        user?.fullName || 'Administrator',
        rejectionReason
      );
      if (!result.ok) return result;
      setRegisteredClubs(result.records);
      addToast(
        status === 'approved'
          ? 'Club approved'
          : status === 'rejected'
            ? 'Club rejected'
            : 'Club moved to pending',
        `${result.record.clubName} is now marked as ${status}.`,
        status === 'approved' ? 'success' : status === 'rejected' ? 'warning' : 'info'
      );
      return { ok: true };
    },
    [user?.fullName, addToast]
  );

  const editClubDetails = useCallback(
    (
      clubId: string,
      updates: Partial<
        Pick<
          RegisteredClubRecord,
          'clubName' | 'category' | 'description' | 'meetingSchedule' | 'venue' | 'expectedMembers'
        >
      >
    ): { ok: true } | { ok: false; error: string } => {
      const result = updateClubRecordDetails(clubId, updates);
      if (!result.ok) return result;
      setRegisteredClubs(result.records);
      addToast('Club details updated', `${result.record.clubName} saved successfully.`, 'success');
      return { ok: true };
    },
    [addToast]
  );

  const removeClubRecord = useCallback(
    (clubId: string) => {
      const next = deleteClubRecord(clubId);
      setRegisteredClubs(next);
      addToast('Club removed', 'The club record was deleted.', 'info');
    },
    [addToast]
  );

  const refreshEvents = useCallback(() => {
    setRegisteredEvents(listRegisteredEvents());
  }, []);

  const submitEventProposal = useCallback(
    (
      payload: CreateEventPayload
    ): { ok: true; record: RegisteredEventRecord } | { ok: false; error: string } => {
      const result = createEventProposal(payload);
      if (!result.ok) return result;
      setRegisteredEvents(result.records);
      addToast(
        'Event submitted for approval',
        `${result.record.title} is now pending Administrator review.`,
        'success'
      );
      return { ok: true, record: result.record };
    },
    [addToast]
  );

  const reviewEventProposal = useCallback(
    (eventId: string, status: EventApprovalStatus): { ok: true } | { ok: false; error: string } => {
      const result = updateEventApprovalStatus(
        eventId,
        status,
        user?.fullName || 'Administrator'
      );
      if (!result.ok) return result;
      setRegisteredEvents(result.records);
      addToast(
        status === 'approved'
          ? 'Event approved'
          : status === 'rejected'
            ? 'Event rejected'
            : 'Event moved to pending',
        `${result.record.title} is now ${status}.`,
        status === 'approved' ? 'success' : status === 'rejected' ? 'warning' : 'info'
      );
      return { ok: true };
    },
    [user?.fullName, addToast]
  );

  const removeEventProposal = useCallback(
    (eventId: string) => {
      const next = deleteEventRecord(eventId);
      setRegisteredEvents(next);
      addToast('Event removed', 'The event record was deleted.', 'info');
    },
    [addToast]
  );

  const submitEventRegistration = useCallback(
    (
      eventId: string,
      details: StudentRegistrationDetails
    ): { ok: true } | { ok: false; error: string } => {
      if (!user) {
        return {
          ok: false,
          error: 'Please sign in through the Student Portal to register for events.',
        };
      }
      const result = registerStudentWithDetails(eventId, user, details);
      if (!result.ok) return result;
      setRegisteredEvents(result.records);
      setRegisteredEventIds((prev) => {
        const next = prev.includes(eventId) ? prev : [...prev, eventId];
        writeIdList(REGISTERED_EVENTS_KEY, next);
        return next;
      });
      addToast(
        'Registration confirmed!',
        `You are registered for ${result.record.title}.`,
        'success'
      );
      return { ok: true };
    },
    [user, addToast]
  );

  const cancelEventRegistration = useCallback(
    (eventId: string, eventTitle: string) => {
      if (!user) return;
      const result = cancelStudentEventRegistration(eventId, user.id);
      if (!result.ok) {
        addToast('Cancel failed', result.error, 'warning');
        return;
      }
      setRegisteredEvents(result.records);
      setRegisteredEventIds((prev) => {
        const next = prev.filter((id) => id !== eventId);
        writeIdList(REGISTERED_EVENTS_KEY, next);
        return next;
      });
      addToast('Registration cancelled', `Removed your registration for ${eventTitle}.`, 'info');
    },
    [user, addToast]
  );

  const saveEventSubEvents = useCallback(
    (eventId: string, subEvents: SubEvent[]): { ok: true } | { ok: false; error: string } => {
      const result = updateEventSubEvents(eventId, subEvents);
      if (!result.ok) return result;
      setRegisteredEvents(result.records);
      addToast(
        'Sub-events updated',
        `${result.record.title} now has ${result.record.subEvents.length} sub-event(s).`,
        'success'
      );
      return { ok: true };
    },
    [addToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      setUser,
      signOut,
      joinedClubIds,
      toggleJoinClub,
      registeredEventIds: userRegisteredEventIds,
      toggleEventRsvp,
      creditProgram,
      creditSummary,
      creditHistory,
      saveProgramConfig,
      changeSubjectStatus,
      resetProgramConfig,
      registeredClubs,
      approvedClubs,
      refreshClubs,
      submitClubRegistration,
      reviewClubRegistration,
      editClubDetails,
      removeClubRecord,
      registeredEvents,
      approvedEvents,
      hackathonCreditSummary,
      refreshEvents,
      submitEventProposal,
      reviewEventProposal,
      removeEventProposal,
      submitEventRegistration,
      cancelEventRegistration,
      saveEventSubEvents,
      toasts,
      addToast,
      removeToast,
    }),
    [
      user,
      setUser,
      signOut,
      joinedClubIds,
      toggleJoinClub,
      userRegisteredEventIds,
      toggleEventRsvp,
      creditProgram,
      creditSummary,
      creditHistory,
      saveProgramConfig,
      changeSubjectStatus,
      resetProgramConfig,
      registeredClubs,
      approvedClubs,
      refreshClubs,
      submitClubRegistration,
      reviewClubRegistration,
      editClubDetails,
      removeClubRecord,
      registeredEvents,
      approvedEvents,
      hackathonCreditSummary,
      refreshEvents,
      submitEventProposal,
      reviewEventProposal,
      removeEventProposal,
      submitEventRegistration,
      cancelEventRegistration,
      saveEventSubEvents,
      toasts,
      addToast,
      removeToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
