export type DevelopmentDomain =
  | 'physical'
  | 'cognitive'
  | 'language'
  | 'social'
  | 'emotional';

export type MilestoneStatus = 'not_yet' | 'emerging' | 'achieved';

export type AgeBandId =
  | '0-3m'
  | '3-6m'
  | '6-9m'
  | '9-12m'
  | '12-18m'
  | '18-24m'
  | '2-3y'
  | '3-4y'
  | '4-5y';

export interface AgeBand {
  id: AgeBandId;
  label: string;
  minMonths: number;
  maxMonths: number;
  summary: string;
}

export interface ChildProfile {
  id: string;
  name: string;
  dateOfBirth: string; // ISO YYYY-MM-DD
  avatarColor: string;
  avatarIcon?: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  ageBand: AgeBandId;
  domain: DevelopmentDomain;
  title: string;
  description: string;
  tip: string;
  isRedFlagItem?: boolean;
}

export interface MilestoneHistoryEntry {
  status: MilestoneStatus;
  timestamp: string; // ISO timestamp
  note?: string;
}

export interface MilestoneRecord {
  childId: string;
  milestoneId: string;
  status: MilestoneStatus;
  achievedDate?: string;
  note?: string;
  updatedAt: string;
  history?: MilestoneHistoryEntry[];
}

export interface LearningActivity {
  id: string;
  ageBand: AgeBandId;
  domain: DevelopmentDomain;
  title: string;
  description: string;
  durationMinutes: number;
  materials: string[];
  steps: string[];
  benefit: string;
}

export interface ActivityRecord {
  childId: string;
  activityId: string;
  isTried: boolean;
  isFavorite: boolean;
  lastTriedAt?: string;
}

export interface DomainProgress {
  domain: DevelopmentDomain;
  total: number;
  achieved: number;
  emerging: number;
  notYet: number;
  completionPercent: number;
}

export type TimelineEventType =
  | 'milestone'
  | 'observation'
  | 'activity'
  | 'development_update';

export interface ParentObservation {
  id: string;
  childId: string;
  type: 'observation' | 'development_update';
  title: string;
  note: string;
  observedDate: string; // YYYY-MM-DD
  photoUri?: string;
  domain?: DevelopmentDomain;
  createdAt: string; // ISO timestamp
  updatedAt?: string; // ISO timestamp
}

export interface CelebrationEvent {
  id: string;
  kind: 'activity' | 'milestone' | 'badge' | 'observation';
  title: string;
  message: string;
  starsEarned: number;
  unlockedBadges?: string[];
}

export type ReminderKind = 'activity' | 'milestone';
export type ReminderFrequency = 'once' | 'daily' | 'weekly';

export interface ReminderItem {
  id: string;
  childId: string;
  kind: ReminderKind;
  title: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:MM
  frequency: ReminderFrequency;
  enabled: boolean;
  createdAt: string;
}

export type CaregiverRole = 'viewer' | 'contributor' | 'guardian';

export interface CaregiverPermission {
  id: string;
  name: string;
  email: string;
  role: CaregiverRole;
  canViewReports: boolean;
  canEditMilestones: boolean;
  canAddObservations: boolean;
  canViewPhotos: boolean;
  createdAt: string;
}

export interface PrivacySettings {
  maskChildDobInReports: boolean;
  hidePhotosByDefault: boolean;
  analyticsSharingEnabled: boolean;
  requirePinForSensitiveActions: boolean;
  parentPinDigest: string | null;
}

export interface PlayPathState {
  children: ChildProfile[];
  activeChildId: string | null;
  milestoneRecords: Record<string, MilestoneRecord>; // key: `${childId}:${milestoneId}`
  activityRecords: Record<string, ActivityRecord>;   // key: `${childId}:${activityId}`
  observations: ParentObservation[];
  reminders: ReminderItem[];
  caregivers: CaregiverPermission[];
  privacySettings: PrivacySettings;
  themeMode: 'system' | 'light' | 'dark';
  reducedMotion: 'system' | 'on' | 'off';
  hasCompletedOnboarding: boolean;
  userEmail: string | null;
}
