import { SEED_MILESTONES } from '../data/seedMilestones';
import {
  AgeBandId,
  DevelopmentDomain,
  Milestone,
  MilestoneRecord,
  MilestoneStatus,
} from '../types/models';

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

export function getNextStatus(current: MilestoneStatus): MilestoneStatus {
  if (current === 'not_yet') return 'emerging';
  if (current === 'emerging') return 'achieved';
  return 'not_yet';
}
