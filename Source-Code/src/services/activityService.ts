import { SEED_ACTIVITIES } from '../data/seedActivities';
import {
  ActivityRecord,
  AgeBandId,
  DevelopmentDomain,
  LearningActivity,
} from '../types/models';

export function makeActivityKey(childId: string, activityId: string): string {
  return `${childId}:${activityId}`;
}

export function getActivities(options?: {
  ageBand?: AgeBandId | 'all';
  domain?: DevelopmentDomain | 'all';
  favoritesOnly?: boolean;
  childId?: string | null;
  records?: Record<string, ActivityRecord>;
}): LearningActivity[] {
  return SEED_ACTIVITIES.filter((activity) => {
    if (options?.ageBand && options.ageBand !== 'all' && activity.ageBand !== options.ageBand) {
      return false;
    }
    if (options?.domain && options.domain !== 'all' && activity.domain !== options.domain) {
      return false;
    }
    if (options?.favoritesOnly) {
      const rec =
        options.childId && options.records
          ? options.records[makeActivityKey(options.childId, activity.id)]
          : undefined;
      if (!rec?.isFavorite) return false;
    }
    return true;
  });
}

export function getActivityById(id: string): LearningActivity | undefined {
  return SEED_ACTIVITIES.find((a) => a.id === id);
}
