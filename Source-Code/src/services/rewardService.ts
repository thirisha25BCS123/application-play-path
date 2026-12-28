import {
  ActivityRecord,
  MilestoneRecord,
  ParentObservation,
} from '../types/models';
import { computeDomainProgress } from './reportService';

export interface RewardBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  tone: 'lavender' | 'mint' | 'peach' | 'sky';
  bonusStars: number;
  unlocked: boolean;
}

export interface ChildRewardsSummary {
  totalStars: number;
  milestoneStars: number;
  activityStars: number;
  observationStars: number;
  levelName: string;
  nextLevelStars: number;
  levelProgressPercent: number;
  badges: RewardBadge[];
  unlockedCount: number;
}

const LEVELS = [
  { min: 0, name: 'Seedling Explorer', next: 25 },
  { min: 25, name: 'Sprout Builder', next: 60 },
  { min: 60, name: 'Blossom Keeper', next: 120 },
  { min: 120, name: 'Garden Champion', next: 200 },
];

export function computeChildRewards(options: {
  childId: string | null;
  milestoneRecords: Record<string, MilestoneRecord>;
  activityRecords: Record<string, ActivityRecord>;
  observations: ParentObservation[];
}): ChildRewardsSummary {
  const { childId, milestoneRecords, activityRecords, observations } = options;

  if (!childId) {
    return {
      totalStars: 0,
      milestoneStars: 0,
      activityStars: 0,
      observationStars: 0,
      levelName: LEVELS[0].name,
      nextLevelStars: LEVELS[0].next,
      levelProgressPercent: 0,
      badges: [],
      unlockedCount: 0,
    };
  }

  let achievedCount = 0;
  let emergingCount = 0;
  for (const rec of Object.values(milestoneRecords)) {
    if (rec.childId !== childId) continue;
    if (rec.status === 'achieved') achievedCount += 1;
    else if (rec.status === 'emerging') emergingCount += 1;
  }

  let completedActivities = 0;
  for (const rec of Object.values(activityRecords)) {
    if (rec.childId === childId && rec.isTried) {
      completedActivities += 1;
    }
  }

  const observationCount = observations.filter(
    (o) => o.childId === childId
  ).length;

  const domainProgress = computeDomainProgress(childId, milestoneRecords);
  const activeDomains = domainProgress.filter(
    (d) => d.achieved > 0 || d.emerging > 0
  ).length;

  const milestoneStars = achievedCount * 10 + emergingCount * 5;
  const activityStars = completedActivities * 5;
  const observationStars = observationCount * 3;
  const baseStars = milestoneStars + activityStars + observationStars;

  const badgeDefs: Array<Omit<RewardBadge, 'unlocked'> & { unlocked: boolean }> = [
    {
      id: 'first-bloom',
      title: 'First Bloom',
      description: 'Achieve your first developmental milestone',
      icon: 'flower',
      tone: 'mint',
      bonusStars: 5,
      unlocked: achievedCount >= 1,
    },
    {
      id: 'growing-sprout',
      title: 'Milestone Tracker',
      description: 'Track 3 or more milestones (Emerging or Achieved)',
      icon: 'leaf',
      tone: 'lavender',
      bonusStars: 10,
      unlocked: achievedCount + emergingCount >= 3,
    },
    {
      id: 'playtime-explorer',
      title: 'Playtime Explorer',
      description: 'Complete your first learning activity',
      icon: 'color-palette',
      tone: 'peach',
      bonusStars: 5,
      unlocked: completedActivities >= 1,
    },
    {
      id: 'activity-star',
      title: 'Activity Champion',
      description: 'Complete 5 or more learning activities',
      icon: 'trophy',
      tone: 'sky',
      bonusStars: 15,
      unlocked: completedActivities >= 5,
    },
    {
      id: 'memory-keeper',
      title: 'Memory Keeper',
      description: 'Record your first parent observation',
      icon: 'camera',
      tone: 'peach',
      bonusStars: 5,
      unlocked: observationCount >= 1,
    },
    {
      id: 'all-rounder',
      title: 'Five-Domain Explorer',
      description: 'Log progress across all 5 developmental domains',
      icon: 'sparkles',
      tone: 'lavender',
      bonusStars: 20,
      unlocked: activeDomains === 5,
    },
    {
      id: 'garden-master',
      title: 'Star Collector',
      description: 'Earn 50+ stars from milestones & activities',
      icon: 'star',
      tone: 'mint',
      bonusStars: 10,
      unlocked: baseStars >= 50,
    },
    {
      id: 'super-star',
      title: 'Super Star',
      description: 'Earn 100+ stars from milestones & activities',
      icon: 'ribbon',
      tone: 'sky',
      bonusStars: 20,
      unlocked: baseStars >= 100,
    },
  ];

  const badgeBonusStars = badgeDefs.reduce(
    (sum, b) => sum + (b.unlocked ? b.bonusStars : 0),
    0
  );
  const totalStars = baseStars + badgeBonusStars;

  let currentLevel = LEVELS[0];
  for (const lvl of LEVELS) {
    if (totalStars >= lvl.min) currentLevel = lvl;
  }

  const span = Math.max(1, currentLevel.next - currentLevel.min);
  const levelProgressPercent = Math.min(
    100,
    Math.round(((totalStars - currentLevel.min) / span) * 100)
  );

  return {
    totalStars,
    milestoneStars,
    activityStars,
    observationStars,
    levelName: currentLevel.name,
    nextLevelStars: currentLevel.next,
    levelProgressPercent,
    badges: badgeDefs,
    unlockedCount: badgeDefs.filter((b) => b.unlocked).length,
  };
}
