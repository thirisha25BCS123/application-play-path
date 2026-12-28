import React, { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState } from '../components/EmptyState';
import { ProgressCard } from '../components/ProgressCard';
import { DomainGardenSections } from '../components/garden/DomainGardenSections';
import { GardenBed } from '../components/garden/GardenBed';
import { PlayText } from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import { formatAgeLabel } from '../data/ageBands';
import { buildGardenPlants } from '../services/gardenService';
import {
  computeDomainProgress,
  computeOverallProgress,
} from '../services/reportService';
import { RootStackParamList } from '../navigation/types';

export function ChildDashboardScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    activeChild,
    state,
    gardenSyncStatus,
    syncActiveChildGarden,
    setMilestoneStatus,
  } = usePlayPath();

  const overall = computeOverallProgress(
    activeChild?.id ?? null,
    state.milestoneRecords
  );
  const domains = useMemo(
    () =>
      computeDomainProgress(activeChild?.id ?? null, state.milestoneRecords),
    [activeChild?.id, state.milestoneRecords]
  );
  const plants = useMemo(
    () => buildGardenPlants(activeChild?.id ?? null, state.milestoneRecords),
    [activeChild?.id, state.milestoneRecords]
  );

  if (!activeChild) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="flower-outline"
          title="No active child profile"
          description="Create a child profile to explore their developmental garden."
          actionLabel="Add Child Profile"
          onAction={() => navigation.navigate('Profiles')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <PlayText variant="title">{activeChild.name}’s Garden</PlayText>
      <PlayText variant="caption" tone="muted">
        Age: {formatAgeLabel(activeChild.dateOfBirth)} • {overall.achieved} milestones bloomed
      </PlayText>

      <ProgressCard
        title="Overall Development"
        subtitle={`${overall.achieved} achieved • ${overall.emerging} emerging of ${overall.total}`}
        percent={overall.percent}
      />

      <GardenBed
        childName={activeChild.name}
        plants={plants}
        dbStatusMessage={gardenSyncStatus?.message}
        onRefreshDb={() => void syncActiveChildGarden()}
        onUpdateStatus={(milestoneId, nextStatus) =>
          setMilestoneStatus(milestoneId, nextStatus)
        }
      />

      <DomainGardenSections
        domains={domains}
        onExploreDomain={(domain) =>
          navigation.navigate('CategoryExplorer', { domain })
        }
      />
    </ScreenContainer>
  );
}
