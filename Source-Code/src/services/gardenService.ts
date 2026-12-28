import { DOMAIN_META } from '../data/ageBands';
import { SEED_MILESTONES } from '../data/seedMilestones';
import {
  AgeBandId,
  DevelopmentDomain,
  Milestone,
  MilestoneRecord,
  MilestoneStatus,
} from '../types/models';
import { getMilestoneStatus } from './milestoneService';

export type GrowthStage = 'seed' | 'sprout' | 'bloom';

export interface GardenPlant {
  milestone: Milestone;
  status: MilestoneStatus;
  stage: GrowthStage;
  record?: MilestoneRecord;
  flowerName: string;
  petalColor: string;
  domainLabel: string;
}

const DOMAIN_FLOWERS: Record<DevelopmentDomain, string> = {
  physical: 'Mint Fern',
  cognitive: 'Sky Bluebell',
  language: 'Lavender Blossom',
  social: 'Peach Marigold',
  emotional: 'Rose Tulip',
};

export function statusToGrowthStage(status: MilestoneStatus): GrowthStage {
  if (status === 'achieved') return 'bloom';
  if (status === 'emerging') return 'sprout';
  return 'seed';
}

export function buildGardenPlants(
  childId: string | null,
  records: Record<string, MilestoneRecord>,
  ageBand?: AgeBandId | 'all'
): GardenPlant[] {
  const milestones =
    ageBand && ageBand !== 'all'
      ? SEED_MILESTONES.filter((m) => m.ageBand === ageBand)
      : SEED_MILESTONES;

  return milestones.map((milestone) => {
    const key = childId ? `${childId}:${milestone.id}` : '';
    const record = key ? records[key] : undefined;
    const status = getMilestoneStatus(records, childId, milestone.id);
    const meta = DOMAIN_META[milestone.domain];

    return {
      milestone,
      status,
      stage: statusToGrowthStage(status),
      record,
      flowerName: DOMAIN_FLOWERS[milestone.domain],
      petalColor: meta.color,
      domainLabel: meta.shortLabel,
    };
  });
}

export function summarizeGarden(plants: GardenPlant[]): {
  blooms: number;
  sprouts: number;
  seeds: number;
  total: number;
} {
  let blooms = 0;
  let sprouts = 0;
  let seeds = 0;
  for (const p of plants) {
    if (p.stage === 'bloom') blooms += 1;
    else if (p.stage === 'sprout') sprouts += 1;
    else seeds += 1;
  }
  return { blooms, sprouts, seeds, total: plants.length };
}
