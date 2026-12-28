import { ALL_DOMAINS } from '../data/ageBands';
import { SEED_ACTIVITIES } from '../data/seedActivities';
import { SEED_MILESTONES } from '../data/seedMilestones';
import {
  ActivityRecord,
  ChildProfile,
  DomainProgress,
  Milestone,
  MilestoneRecord,
} from '../types/models';
import { getMilestoneStatus } from './milestoneService';

export function computeDomainProgress(
  childId: string | null,
  records: Record<string, MilestoneRecord>
): DomainProgress[] {
  return ALL_DOMAINS.map((domain) => {
    const items = SEED_MILESTONES.filter((m) => m.domain === domain);
    let achieved = 0;
    let emerging = 0;
    let notYet = 0;

    for (const item of items) {
      const status = getMilestoneStatus(records, childId, item.id);
      if (status === 'achieved') achieved += 1;
      else if (status === 'emerging') emerging += 1;
      else notYet += 1;
    }

    const total = items.length;
    const completionPercent =
      total === 0 ? 0 : Math.round(((achieved + emerging * 0.5) / total) * 100);

    return { domain, total, achieved, emerging, notYet, completionPercent };
  });
}

export function computeOverallProgress(
  childId: string | null,
  records: Record<string, MilestoneRecord>
): {
  achieved: number;
  emerging: number;
  notYet: number;
  total: number;
  percent: number;
} {
  const breakdown = computeDomainProgress(childId, records);
  const total = breakdown.reduce((sum, d) => sum + d.total, 0);
  const achieved = breakdown.reduce((sum, d) => sum + d.achieved, 0);
  const emerging = breakdown.reduce((sum, d) => sum + d.emerging, 0);
  const notYet = breakdown.reduce((sum, d) => sum + d.notYet, 0);
  const percent =
    total === 0 ? 0 : Math.round(((achieved + emerging * 0.5) / total) * 100);
  return { achieved, emerging, notYet, total, percent };
}

export function computeActivityAnalytics(
  childId: string | null,
  activityRecords: Record<string, ActivityRecord>
): { triedCount: number; favoriteCount: number; totalMinutes: number } {
  if (!childId) return { triedCount: 0, favoriteCount: 0, totalMinutes: 0 };
  let triedCount = 0;
  let favoriteCount = 0;
  let totalMinutes = 0;

  for (const rec of Object.values(activityRecords)) {
    if (rec.childId !== childId) continue;
    if (rec.isFavorite) favoriteCount += 1;
    if (rec.isTried) {
      triedCount += 1;
      const act = SEED_ACTIVITIES.find((a) => a.id === rec.activityId);
      totalMinutes += act?.durationMinutes ?? 0;
    }
  }

  return { triedCount, favoriteCount, totalMinutes };
}

export function getGuidanceItems(
  childId: string | null,
  records: Record<string, MilestoneRecord>
): Milestone[] {
  if (!childId) return [];
  return SEED_MILESTONES.filter((m) => {
    if (!m.isRedFlagItem) return false;
    return getMilestoneStatus(records, childId, m.id) === 'not_yet';
  });
}

export function buildTextReport(
  child: ChildProfile | null,
  records: Record<string, MilestoneRecord>
): string {
  const header = child
    ? `PlayPath Progress Report for ${child.name} (DOB: ${child.dateOfBirth})`
    : 'PlayPath Progress Report';
  const overall = computeOverallProgress(child?.id ?? null, records);
  const domains = computeDomainProgress(child?.id ?? null, records);

  const lines = [
    header,
    `Overall Progress: ${overall.percent}% (${overall.achieved}/${overall.total} achieved, ${overall.emerging} emerging)`,
    '',
    'Domain Breakdown:',
    ...domains.map(
      (d) =>
        `- ${d.domain.toUpperCase()}: ${d.completionPercent}% (${d.achieved} achieved, ${d.emerging} emerging, ${d.notYet} not yet observed)`
    ),
    '',
    'Note: PlayPath is an educational tracking tool and not a medical diagnosis.',
  ];
  return lines.join('\n');
}
