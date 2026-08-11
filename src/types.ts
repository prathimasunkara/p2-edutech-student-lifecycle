// Domain types for P² Edu-tech Student Lifecycle Management

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Demo Scheduled' | 'Enrolled';

export const LEAD_STATUSES: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Demo Scheduled',
  'Enrolled',
];

export interface FollowUpNote {
  id: string;
  note: string;
  author: string;
  date: string; // ISO
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: LeadStatus;
  courseInterest: string[]; // tags
  source: string;
  followUps: FollowUpNote[];
  assignedTo: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  value: number; // potential course fee
}

export type ProjectStatus = 'Not Started' | 'In Progress' | 'Submitted' | 'Reviewed';

export interface Project {
  id: string;
  name: string;
  type: 'mini' | 'major';
  status: ProjectStatus;
  score?: number; // out of 100, if reviewed
}

export interface Student {
  id: string;
  name: string;
  email: string;
  batch: string;
  course: string;
  avatarColor: string; // tailwind gradient classes
  initials: string;
  totalClasses: number;
  classesAttended: number;
  totalPracticals: number;
  practicalsCompleted: number;
  projects: Project[];
  overallProgress: number; // 0-100
  mentor: string;
  enrollmentDate: string; // ISO
  phone: string;
}

export interface BatchFeedback {
  id: string;
  batch: string;
  category: string;
  score: number; // 1-5 or 0-100 depending on category
  responses: number;
  trend: 'up' | 'down' | 'flat';
  highlights: string[]; // notable comments
}

export interface BatchSummary {
  batch: string;
  course: string;
  studentCount: number;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Completed';
  categories: string[];
  feedback: BatchFeedback[];
  nps: number;
  satisfaction: number; // average %
}

export type ModuleId = 'leads' | 'students' | 'batches';

export interface HindsightMemory {
  id: string;
  module: ModuleId;
  content: string;
  tags: string[];
  timestamp: string;
}
