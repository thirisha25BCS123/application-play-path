import { DOMAIN_META } from '../data/ageBands';
import { SEED_ACTIVITIES } from '../data/seedActivities';
import { SEED_MILESTONES } from '../data/seedMilestones';
import {
  ActivityRecord,
  ChildProfile,
  DevelopmentDomain,
  MilestoneRecord,
  ParentObservation,
  TimelineEventType,
} from '../types/models';
import { MILESTONE_STATUS_META } from './milestoneService';

export type DateFilterPreset = 'all' | '7d' | '30d' | '90d';

export interface TimelineItem {
  id: string;
  type: TimelineEventType;
  title: string;
  subtitle: string;
  timestamp: string;
  domain?: DevelopmentDomain;
  accentColor: string;
  activityId?: string;
  observation?: ParentObservation;
}

const DATE_WINDOW_DAYS: Record<Exclude<DateFilterPreset, 'all'>, number> = {
  '7d': 7,
  '30d': 30,
  '90d': 90,
};

export function buildChildTimeline(options: {
  child: ChildProfile | null;
  milestoneRecords: Record<string, MilestoneRecord>;
  activityRecords: Record<string, ActivityRecord>;
  observations: ParentObservation[];
  dateFilter?: DateFilterPreset;
  typeFilter?: TimelineEventType | 'all';
  sortOrder?: 'newest' | 'oldest';
}): TimelineItem[] {
  const {
    child,
    milestoneRecords,
    activityRecords,
    observations,
    dateFilter = 'all',
    typeFilter = 'all',
    sortOrder = 'newest',
  } = options;

  if (!child) return [];

  const items: TimelineItem[] = [];

  // 1. Milestone history & updates
  for (const record of Object.values(milestoneRecords)) {
    if (record.childId !== child.id) continue;
    const milestone = SEED_MILESTONES.find((m) => m.id === record.milestoneId);
    if (!milestone) continue;
    const domainMeta = DOMAIN_META[milestone.domain];

    const entries =
      record.history && record.history.length > 0
        ? record.history
        : [{ status: record.status, timestamp: record.updatedAt, note: record.note }];

    entries.forEach((entry, idx) => {
      items.push({
        id: `ms-${record.milestoneId}-${entry.timestamp}-${idx}`,
        type: 'milestone',
        title: milestone.title,
        subtitle: `${MILESTONE_STATUS_META[entry.status].label} • ${domainMeta.shortLabel}`,
        timestamp: entry.timestamp,
        domain: milestone.domain,
        accentColor: domainMeta.color,
      });
    });
  }

  // 2. Tried learning activities
  for (const rec of Object.values(activityRecords)) {
    if (rec.childId !== child.id || !rec.isTried || !rec.lastTriedAt) continue;
    const activity = SEED_ACTIVITIES.find((a) => a.id === rec.activityId);
    if (!activity) continue;
    const domainMeta = DOMAIN_META[activity.domain];
    items.push({
      id: `act-${rec.activityId}-${rec.lastTriedAt}`,
      type: 'activity',
      title: `Tried: ${activity.title}`,
      subtitle: `${domainMeta.shortLabel} • ${activity.durationMinutes} min play`,
      timestamp: rec.lastTriedAt,
      domain: activity.domain,
      accentColor: domainMeta.color,
      activityId: activity.id,
    });
  }

  // 3. Parent observations & important development updates
  for (const obs of observations) {
    if (obs.childId !== child.id) continue;
    const domainMeta = obs.domain ? DOMAIN_META[obs.domain] : null;
    const effectiveTimestamp = obs.observedDate
      ? `${obs.observedDate}T12:00:00.000Z`
      : obs.createdAt;
    items.push({
      id: obs.id,
      type: obs.type,
      title: obs.title,
      subtitle:
        obs.note ||
        (obs.type === 'development_update'
          ? 'Development update'
          : 'Parent observation'),
      timestamp: effectiveTimestamp,
      domain: obs.domain,
      accentColor: domainMeta?.color ?? '#6B57B8',
      observation: obs,
    });
  }

  // 4. Child profile creation milestone
  items.push({
    id: `profile-${child.id}`,
    type: 'development_update',
    title: `${child.name}’s PlayPath journey started`,
    subtitle: `Profile created (DOB: ${child.dateOfBirth})`,
    timestamp: child.createdAt,
    accentColor: child.avatarColor,
  });

  // Apply date filter
  const nowMs = Date.now();
  const filteredByDate =
    dateFilter === 'all'
      ? items
      : items.filter((item) => {
          const ts = new Date(item.timestamp).getTime();
          if (Number.isNaN(ts)) return false;
          const cutoff =
            nowMs - DATE_WINDOW_DAYS[dateFilter] * 24 * 60 * 60 * 1000;
          return ts >= cutoff;
        });

  // Apply type filter
  const filteredByType =
    typeFilter === 'all'
      ? filteredByDate
      : filteredByDate.filter((item) => item.type === typeFilter);

  // Sort chronologically
  return filteredByType.sort((a, b) => {
    const tA = new Date(a.timestamp).getTime();
    const tB = new Date(b.timestamp).getTime();
    return sortOrder === 'newest' ? tB - tA : tA - tB;
  });
}
