import { CampusEvent, Club, RoleShowcaseItem } from '../types';

export const UNIVERSITY_NAME = 'University Campus';
export const PLATFORM_NAME = 'CampusSync';

export const HERO_STATS = [
  { label: 'Active Student Clubs', value: '0', detail: 'Add clubs to populate directory' },
  { label: 'Registered Members', value: '0', detail: 'Students & club coordinators' },
  { label: 'Scheduled Events', value: '0', detail: 'Ready for upcoming events' },
  { label: 'Credit Tracking', value: 'Live', detail: 'Dynamic progress calculations' },
];

export const CLUBS: Club[] = [];

export const EVENTS: CampusEvent[] = [];

export const ROLE_SHOWCASE: RoleShowcaseItem[] = [
  {
    role: 'student',
    title: 'Students',
    subtitle: 'Discover, join, and participate',
    description:
      'Browse active student clubs, stay informed about upcoming workshops and events, RSVP in one click, and track your course credits.',
    capabilities: [
      'Explore clubs by discipline and meeting schedule',
      'Register for workshops, seminars, and campus events',
      'Track course credits, earned credits, and remaining targets',
      'View participation history, certificates, and notifications',
    ],
  },
  {
    role: 'coordinator',
    title: 'Club Coordinators',
    subtitle: 'Organize, schedule, and lead',
    description:
      'Manage day-to-day club operations with structured event proposals, member rosters, and QR attendance tracking.',
    capabilities: [
      'Publish club profiles, recruitment windows, and meeting times',
      'Create event proposals and manage campus venues',
      'Monitor student RSVPs, capacities, and attendance records',
      'Coordinate directly with university administrators',
    ],
  },
  {
    role: 'admin',
    title: 'Administrators',
    subtitle: 'Govern, approve, and oversee',
    description:
      'Maintain unified visibility across every club and event, approve proposals, and configure academic credit requirements.',
    capabilities: [
      'Review and approve new clubs and event venue requests',
      'Configure course credit targets and semester requirements',
      'Oversee students, coordinators, and attendance logs',
      'View institution-wide participation and analytics',
    ],
    note: 'Administrator accounts are provisioned internally and cannot be created through public registration.',
  },
];

export const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Sign In With Your Role',
    description:
      'Students and Club Coordinators use the shared portal login, while Administrators access the dedicated Admin Portal.',
  },
  {
    number: '02',
    title: 'Coordinate Clubs & Venues',
    description:
      'Clubs publish schedules, open recruitment windows, and propose events while administrators review and approve submissions.',
  },
  {
    number: '03',
    title: 'Track Events & Credits',
    description:
      'Students register for events, log attendance via QR check-in, and monitor semester-wise course credit progress.',
  },
];

export const ABOUT_VALUES = [
  {
    title: 'Unified Campus Calendar',
    description:
      'One reliable source of truth replacing scattered spreadsheets, posters, and group chat announcements.',
  },
  {
    title: 'Transparent Governance',
    description:
      'Clear role boundaries between Students, Club Coordinators, and Administrators keep approvals fast and accountable.',
  },
  {
    title: 'Student-First Design',
    description:
      'Built for rapid discovery on phones, tablets, and laptops so every learner can find their community effortlessly.',
  },
  {
    title: 'Accessible Collaboration',
    description:
      'Encourages cross-department teamwork between technical, cultural, literary, sports, and community service clubs.',
  },
];

export interface GovernanceMember {
  name: string;
  role: string;
  department: string;
  email: string;
}

export const GOVERNANCE_TEAM: GovernanceMember[] = [];

export const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Information Technology',
  'Data Science & AI',
  'Civil Engineering',
  'Business Administration',
  'Humanities & Liberal Arts',
  'Applied Sciences',
];

export const YEARS_OF_STUDY = [
  '1st Year (Freshman)',
  '2nd Year (Sophomore)',
  '3rd Year (Junior)',
  '4th Year (Senior)',
  'Postgraduate',
];
