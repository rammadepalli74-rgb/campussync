export type UserRole = 'admin' | 'coordinator' | 'student';

export type RegisterableRole = 'student' | 'coordinator';

export type ClubCategory =
  | 'Technology'
  | 'Cultural'
  | 'Sports'
  | 'Robotics & AI'
  | 'Literary'
  | 'Community Service'
  | 'Photography & Media';

export type EventCategory =
  | 'Workshop'
  | 'Hackathon'
  | 'Seminar'
  | 'Cultural Fest'
  | 'Sports Meet'
  | 'Networking'
  | 'Competition';

export type EventGroup = 'group_2' | 'group_3' | 'hackathon';

export interface SubEvent {
  id: string;
  name: string;
  schedule?: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  studentId?: string;
  collegeName?: string;
  collegeId?: string;
  department: string;
  yearOfStudy?: string;
  clubName?: string;
  joinedDate: string;
  status?: 'active' | 'suspended';
  lastLoginAt?: string;
}

export interface PortalSessionControls {
  studentLoginEnabled: boolean;
  coordinatorLoginEnabled: boolean;
  studentRegistrationEnabled: boolean;
  coordinatorRegistrationEnabled: boolean;
  updatedAt?: string;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  category: ClubCategory;
  tagline: string;
  description: string;
  membersCount: number;
  upcomingEventsCount: number;
  meetingSchedule: string;
  venue: string;
  coordinator: string;
  coordinatorEmail: string;
  president: string;
  foundedYear: number;
  accentGradient: string;
  badgeColor: string;
  highlights: string[];
  tags: string[];
  isFeatured?: boolean;
  openForRecruitment: boolean;
}

export interface CampusEvent {
  id: string;
  title: string;
  clubId: string;
  clubName: string;
  category: EventCategory;
  date: string;
  displayDate: string;
  monthShort: string;
  dayNumber: string;
  time: string;
  venue: string;
  description: string;
  fullAgenda: string[];
  capacity: number;
  registeredCount: number;
  isFeatured?: boolean;
  registrationOpen: boolean;
  speakerOrHost: string;
  accentGradient: string;
  tags: string[];
  eventGroup?: EventGroup;
  credits?: number;
  isNonCgpa?: boolean;
  subEvents?: SubEvent[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning';
}

export interface RoleShowcaseItem {
  role: UserRole;
  title: string;
  subtitle: string;
  description: string;
  capabilities: string[];
  note?: string;
}

export * from './credits';
