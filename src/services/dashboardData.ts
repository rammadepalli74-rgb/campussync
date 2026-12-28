export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  category: 'event' | 'club' | 'approval' | 'credit' | 'system';
  read: boolean;
}

export interface StudentRecord {
  id: string;
  studentId: string;
  name: string;
  email: string;
  department: string;
  year: string;
  clubsJoined: number;
  eventsAttended: number;
  earnedCredits: number;
  status: 'active' | 'inactive';
}

export interface CoordinatorRecord {
  id: string;
  name: string;
  email: string;
  department: string;
  clubName: string;
  eventsManaged: number;
  status: 'verified' | 'pending';
}

export interface ClubApprovalRequest {
  id: string;
  clubName: string;
  category: string;
  proposedBy: string;
  department: string;
  submittedDate: string;
  expectedMembers: number;
  summary: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AttendanceRecord {
  id: string;
  eventTitle: string;
  clubName: string;
  date: string;
  venue: string;
  studentName: string;
  studentId: string;
  checkInTime: string;
  method: 'QR Scan' | 'Manual';
  status: 'present' | 'late' | 'absent';
}

export interface CertificateRecord {
  id: string;
  title: string;
  issuerClub: string;
  issuedDate: string;
  credentialCode: string;
  type: 'Participation' | 'Achievement' | 'Leadership';
}

export interface ManagedEventRecord {
  id: string;
  title: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  capacity: number;
  registered: number;
  status: 'approved' | 'pending' | 'draft';
}

export interface ParticipationPoint {
  label: string;
  events: number;
  registrations: number;
}

export interface ClubMemberRecord {
  id: string;
  name: string;
  studentId: string;
  dept: string;
  role: string;
  joined: string;
  attendance: string;
}

// Empty initial datasets — ready for real backend / database records
export const DEMO_STUDENTS: StudentRecord[] = [];
export const DEMO_COORDINATORS: CoordinatorRecord[] = [];
export const INITIAL_APPROVALS: ClubApprovalRequest[] = [];
export const INITIAL_ATTENDANCE: AttendanceRecord[] = [];
export const DEMO_CERTIFICATES: CertificateRecord[] = [];
export const INITIAL_NOTIFICATIONS: Record<'admin' | 'coordinator' | 'student', AppNotification[]> = {
  admin: [],
  coordinator: [],
  student: [],
};
export const MONTHLY_PARTICIPATION_SERIES: ParticipationPoint[] = [];
export const CLUB_MEMBERS_DEMO: ClubMemberRecord[] = [];
