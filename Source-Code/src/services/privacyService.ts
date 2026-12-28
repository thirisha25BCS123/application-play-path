import { CaregiverRole, PrivacySettings } from '../types/models';

export const DEFAULT_PRIVACY_SETTINGS: PrivacySettings = {
  maskChildDobInReports: false,
  hidePhotosByDefault: false,
  analyticsSharingEnabled: false,
  requirePinForSensitiveActions: false,
  parentPinDigest: null,
};

export const ROLE_PERMISSION_PRESETS: Record<
  CaregiverRole,
  {
    label: string;
    description: string;
    canViewReports: boolean;
    canEditMilestones: boolean;
    canAddObservations: boolean;
    canViewPhotos: boolean;
  }
> = {
  viewer: {
    label: 'Viewer',
    description: 'Read-only access to milestones & reports (no photo access).',
    canViewReports: true,
    canEditMilestones: false,
    canAddObservations: false,
    canViewPhotos: false,
  },
  contributor: {
    label: 'Contributor',
    description: 'Can log milestones, activities & observations.',
    canViewReports: true,
    canEditMilestones: true,
    canAddObservations: true,
    canViewPhotos: true,
  },
  guardian: {
    label: 'Guardian',
    description: 'Full co-parent access to child profiles & reports.',
    canViewReports: true,
    canEditMilestones: true,
    canAddObservations: true,
    canViewPhotos: true,
  },
};

/**
 * Masks exact date of birth to birth year only when parent privacy mode is enabled.
 */
export function maskDateOfBirth(
  dateOfBirth: string,
  shouldMask: boolean
): string {
  if (!shouldMask) return dateOfBirth;
  const year = dateOfBirth.slice(0, 4);
  return /^\d{4}$/.test(year) ? `${year}-**-**` : 'Protected';
}

/**
 * Simple deterministic local PIN digest for guarding in-app sensitive actions
 * (not a replacement for OS Keystore / server-side password hashing).
 */
export function computeLocalPinDigest(pin: string): string {
  const salted = `playpath-v1:${pin.trim()}`;
  let hash = 2166136261;
  for (let i = 0; i < salted.length; i += 1) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `pp_${(hash >>> 0).toString(16)}`;
}

export function verifyLocalPin(
  pin: string,
  storedDigest: string | null
): boolean {
  if (!storedDigest) return true;
  return computeLocalPinDigest(pin) === storedDigest;
}
