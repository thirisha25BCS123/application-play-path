import { SEED_MILESTONES } from '../data/seedMilestones';
import {
  AgeBandId,
  DevelopmentDomain,
  Milestone,
  MilestoneRecord,
  MilestoneStatus,
} from '../types/models';

export const MILESTONE_STATUS_META: Record<
  MilestoneStatus,
  { label: string; shortLabel: string }
> = {
  achieved: { label: 'Achieved', shortLabel: 'Achieved' },
  emerging: { label: 'Emerging', shortLabel: 'Emerging' },
  not_yet: { label: 'Not Yet Observed', shortLabel: 'Not Yet Observed' },
};

export const MILESTONE_STATUS_ORDER: MilestoneStatus[] = [
  'achieved',
  'emerging',
  'not_yet',
];

export function makeMilestoneKey(childId: string, milestoneId: string): string {
  return `${childId}:${milestoneId}`;
}

export function getMilestones(options?: {
  ageBand?: AgeBandId | 'all';
  domain?: DevelopmentDomain | 'all';
}): Milestone[] {
  return SEED_MILESTONES.filter((m) => {
    if (options?.ageBand && options.ageBand !== 'all' && m.ageBand !== options.ageBand) {
      return false;
    }
    if (options?.domain && options.domain !== 'all' && m.domain !== options.domain) {
      return false;
    }
    return true;
  });
}

export function getMilestoneStatus(
  records: Record<string, MilestoneRecord>,
  childId: string | null,
  milestoneId: string
): MilestoneStatus {
  if (!childId) return 'not_yet';
  return records[makeMilestoneKey(childId, milestoneId)]?.status ?? 'not_yet';
}

export function getMilestoneRecord(
  records: Record<string, MilestoneRecord>,
  childId: string | null,
  milestoneId: string
): MilestoneRecord | undefined {
  if (!childId) return undefined;
  return records[makeMilestoneKey(childId, milestoneId)];
}

export function getNextStatus(current: MilestoneStatus): MilestoneStatus {
  if (current === 'not_yet') return 'emerging';
  if (current === 'emerging') return 'achieved';
  return 'not_yet';
}

export function formatMilestoneTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
