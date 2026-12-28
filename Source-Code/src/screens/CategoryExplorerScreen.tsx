import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { ProgressCard } from '../components/ProgressCard';
import { MilestoneCard } from '../components/MilestoneCard';
import { ActivityCard } from '../components/ActivityCard';
import { GradientBanner, PlayText } from '../components/ui';
import {
  DOMAIN_GARDEN_CONFIG,
  DomainGardenIllustration,
} from '../components/garden/DomainGardenIllustration';
import { usePlayPath } from '../context/PlayPathContext';
import { DOMAIN_META } from '../data/ageBands';
import {
  getMilestones,
  getMilestoneRecord,
  getMilestoneStatus,
} from '../services/milestoneService';
import { getActivities, makeActivityKey } from '../services/activityService';
import { computeDomainProgress } from '../services/reportService';
import { RootStackParamList } from '../navigation/types';

export function CategoryExplorerScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'CategoryExplorer'>>();
  const domain = route.params.domain;

  const {
    activeChild,
    state,
    setMilestoneStatus,
    toggleActivityFavorite,
  } = usePlayPath();

  const meta = DOMAIN_META[domain];
  const cfg = DOMAIN_GARDEN_CONFIG[domain];

  const domainProgress = useMemo(() => {
    const all = computeDomainProgress(
      activeChild?.id ?? null,
      state.milestoneRecords
    );
    return all.find((d) => d.domain === domain) ?? all[0];
  }, [activeChild?.id, state.milestoneRecords, domain]);

  const milestones = useMemo(() => getMilestones({ domain }), [domain]);
  const activities = useMemo(() => getActivities({ domain }), [domain]);

  return (
    <ScreenContainer>
      <GradientBanner gradient={cfg.gradient} padding={20}>
        <View style={styles.heroRow}>
          <DomainGardenIllustration domain={domain} size="lg" />
          <View style={styles.heroText}>
            <PlayText variant="overline" color={cfg.accentColor}>
              {cfg.gardenName}
            </PlayText>
            <PlayText variant="title">{meta.label}</PlayText>
            <PlayText variant="body" tone="muted">
              {cfg.tagline}
            </PlayText>
          </View>
        </View>
      </GradientBanner>

      <ProgressCard
        title={`${meta.shortLabel} Progress`}
        subtitle={`${domainProgress.achieved} achieved • ${domainProgress.emerging} emerging • ${domainProgress.notYet} not yet`}
        percent={domainProgress.completionPercent}
        accentColor={cfg.accentColor}
      />

      <View style={styles.sectionHeader}>
        <PlayText variant="heading">
          {meta.shortLabel} Milestones ({milestones.length})
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Tap any badge to record progress
        </PlayText>
      </View>

      {milestones.map((milestone) => {
        const status = getMilestoneStatus(
          state.milestoneRecords,
          activeChild?.id ?? null,
          milestone.id
        );
        const record = getMilestoneRecord(
          state.milestoneRecords,
          activeChild?.id ?? null,
          milestone.id
        );
        return (
          <MilestoneCard
            key={milestone.id}
            milestone={milestone}
            status={status}
            record={record}
            onSelectStatus={(nextStatus) => {
              if (!activeChild) return;
              setMilestoneStatus(milestone.id, nextStatus);
            }}
          />
        );
      })}

      <View style={styles.sectionHeader}>
        <PlayText variant="heading">
          Play & Learn Ideas ({activities.length})
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Activities supporting {meta.shortLabel.toLowerCase()} growth
        </PlayText>
      </View>

      {activities.map((activity) => {
        const rec = activeChild
          ? state.activityRecords[makeActivityKey(activeChild.id, activity.id)]
          : undefined;
        return (
          <ActivityCard
            key={activity.id}
            activity={activity}
            isTried={Boolean(rec?.isTried)}
            isFavorite={Boolean(rec?.isFavorite)}
            onPress={() =>
              navigation.navigate('ActivityDetail', { activityId: activity.id })
            }
            onToggleFavorite={() => toggleActivityFavorite(activity.id)}
          />
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  heroText: {
    flex: 1,
    gap: 4,
  },
  sectionHeader: {
    gap: 2,
    marginTop: 4,
  },
});
