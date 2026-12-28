import {
  AGE_BANDS,
  calculateAgeInMonths,
  DOMAIN_META,
  getAgeBandForMonths,
} from '../data/ageBands';
import { SEED_ACTIVITIES } from '../data/seedActivities';
import {
  ActivityRecord,
  AgeBandId,
  ChildProfile,
  DevelopmentDomain,
  LearningActivity,
  MilestoneRecord,
} from '../types/models';
import { computeDomainProgress } from './reportService';

export interface RecommendedActivity {
  activity: LearningActivity;
  reason: string;
  score: number;
}

export interface CompletedActivityEntry {
  activity: LearningActivity;
  record: ActivityRecord;
}

export function makeActivityKey(childId: string, activityId: string): string {
  return `${childId}:${activityId}`;
}

export function getActivities(options?: {
  ageBand?: AgeBandId | 'all';
  domain?: DevelopmentDomain | 'all';
  favoritesOnly?: boolean;
  completedOnly?: boolean;
  childId?: string | null;
  records?: Record<string, ActivityRecord>;
}): LearningActivity[] {
  return SEED_ACTIVITIES.filter((activity) => {
    if (
      options?.ageBand &&
      options.ageBand !== 'all' &&
      activity.ageBand !== options.ageBand
    ) {
      return false;
    }
    if (
      options?.domain &&
      options.domain !== 'all' &&
      activity.domain !== options.domain
    ) {
      return false;
    }
    if (options?.favoritesOnly) {
      const rec =
        options.childId && options.records
          ? options.records[makeActivityKey(options.childId, activity.id)]
          : undefined;
      if (!rec?.isFavorite) return false;
    }
    if (options?.completedOnly) {
      const rec =
        options.childId && options.records
          ? options.records[makeActivityKey(options.childId, activity.id)]
          : undefined;
      if (!rec?.isTried) return false;
    }
    return true;
  });
}

export function getActivityById(id: string): LearningActivity | undefined {
  return SEED_ACTIVITIES.find((a) => a.id === id);
}

/**
 * Recommends suitable activities based on the child's age band and
 * developmental domains that have room to grow.
 */
export function getRecommendedActivities(options: {
  child: ChildProfile | null;
  milestoneRecords: Record<string, MilestoneRecord>;
  activityRecords: Record<string, ActivityRecord>;
  limit?: number;
}): RecommendedActivity[] {
  const { child, milestoneRecords, activityRecords, limit = 4 } = options;
  if (!child) return [];

  const months = calculateAgeInMonths(child.dateOfBirth);
  const childBand = getAgeBandForMonths(months);
  const childBandIdx = AGE_BANDS.findIndex((b) => b.id === childBand.id);

  const domainProgress = computeDomainProgress(child.id, milestoneRecords);
  const domainPercentMap = Object.fromEntries(
    domainProgress.map((d) => [d.domain, d.completionPercent])
  ) as Record<DevelopmentDomain, number>;

  const scored = SEED_ACTIVITIES.map((activity) => {
    const bandIdx = AGE_BANDS.findIndex((b) => b.id === activity.ageBand);
    const bandDistance = Math.abs(bandIdx - childBandIdx);
    const rec = activityRecords[makeActivityKey(child.id, activity.id)];
    const domainCompletion = domainPercentMap[activity.domain] ?? 0;

    let score = 0;
    if (bandDistance === 0) score += 60;
    else if (bandDistance === 1) score += 30;
    else score += Math.max(0, 15 - bandDistance * 3);

    // Boost domains with lower completion so activities support growth areas
    score += Math.round((100 - domainCompletion) * 0.35);

    // Prefer untried activities first
    if (!rec?.isTried) score += 15;

    const domainLabel = DOMAIN_META[activity.domain].shortLabel;
    const reason =
      bandDistance === 0
        ? `Matches ${childBand.label} • Supports ${domainLabel}`
        : `Supports ${domainLabel} (${domainCompletion}% complete)`;

    return { activity, reason, score };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/**
 * Returns completed activities for a child sorted newest first.
 */
export function getCompletedActivityHistory(
  childId: string | null,
  activityRecords: Record<string, ActivityRecord>
): CompletedActivityEntry[] {
  if (!childId) return [];
  const entries: CompletedActivityEntry[] = [];

  for (const record of Object.values(activityRecords)) {
    if (record.childId !== childId || !record.isTried) continue;
    const activity = getActivityById(record.activityId);
    if (!activity) continue;
    entries.push({ activity, record });
  }

  return entries.sort((a, b) => {
    const tA = a.record.lastTriedAt
      ? new Date(a.record.lastTriedAt).getTime()
      : 0;
    const tB = b.record.lastTriedAt
      ? new Date(b.record.lastTriedAt).getTime()
      : 0;
    return tB - tA;
  });
}
