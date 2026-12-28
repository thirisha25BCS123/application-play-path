import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState } from '../components/EmptyState';
import { ProgressCard } from '../components/ProgressCard';
import { MilestoneCard } from '../components/MilestoneCard';
import { ActivityCard } from '../components/ActivityCard';
import { DomainGardenSections } from '../components/garden/DomainGardenSections';
import { GardenBed } from '../components/garden/GardenBed';
import { RewardSummaryBanner } from '../components/rewards/RewardSummaryBanner';
import {
  GradientBanner,
  PlayCard,
  PlayIcon,
  PlayText,
  ResponsiveGrid,
} from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import {
  calculateAgeInMonths,
  DOMAIN_META,
  formatAgeLabel,
  getAgeBandForMonths,
} from '../data/ageBands';
import { SEED_MILESTONES } from '../data/seedMilestones';
import { getActivities, makeActivityKey } from '../services/activityService';
import { buildGardenPlants } from '../services/gardenService';
import {
  getMilestones,
  getMilestoneRecord,
  getMilestoneStatus,
} from '../services/milestoneService';
import {
  computeDomainProgress,
  computeOverallProgress,
} from '../services/reportService';
import { computeChildRewards } from '../services/rewardService';
import { useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

export function ChildDashboardScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'ChildDashboard'>>();

  const {
    activeChild,
    state,
    gardenSyncStatus,
    selectChild,
    syncActiveChildGarden,
    setMilestoneStatus,
    toggleActivityFavorite,
  } = usePlayPath();

  const targetChild = useMemo(() => {
    const requestedId = route.params?.childId;
    if (requestedId) {
      return state.children.find((c) => c.id === requestedId) ?? activeChild;
    }
    return activeChild;
  }, [route.params?.childId, state.children, activeChild]);

  if (!targetChild) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="flower-outline"
          title="No child profile selected"
          description="Create a child profile to open their individual developmental dashboard."
          actionLabel="Add Child Profile"
          onAction={() => navigation.navigate('Profiles')}
        />
      </ScreenContainer>
    );
  }

  const ageBand = getAgeBandForMonths(
    calculateAgeInMonths(targetChild.dateOfBirth)
  );

  const overall = computeOverallProgress(
    targetChild.id,
    state.milestoneRecords
  );
  const domains = useMemo(
    () => computeDomainProgress(targetChild.id, state.milestoneRecords),
    [targetChild.id, state.milestoneRecords]
  );

  const ageMilestones = useMemo(() => {
    const scoped = getMilestones({ ageBand: ageBand.id });
    return scoped.length > 0 ? scoped : getMilestones();
  }, [ageBand.id]);

  const ageActivities = useMemo(() => {
    const scoped = getActivities({ ageBand: ageBand.id });
    return scoped.length > 0 ? scoped : getActivities();
  }, [ageBand.id]);

  const plants = useMemo(
    () =>
      buildGardenPlants(targetChild.id, state.milestoneRecords, ageBand.id),
    [targetChild.id, state.milestoneRecords, ageBand.id]
  );

  const achievedMilestones = useMemo(
    () =>
      SEED_MILESTONES.filter(
        (m) =>
          getMilestoneStatus(state.milestoneRecords, targetChild.id, m.id) ===
          'achieved'
      ),
    [state.milestoneRecords, targetChild.id]
  );

  const triedActivitiesCount = useMemo(
    () =>
      Object.values(state.activityRecords).filter(
        (r) => r.childId === targetChild.id && r.isTried
      ).length,
    [state.activityRecords, targetChild.id]
  );

  const rewards = useMemo(
    () =>
      computeChildRewards({
        childId: targetChild.id,
        milestoneRecords: state.milestoneRecords,
        activityRecords: state.activityRecords,
        observations: state.observations,
      }),
    [
      targetChild.id,
      state.milestoneRecords,
      state.activityRecords,
      state.observations,
    ]
  );

  return (
    <ScreenContainer>
      {state.children.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.switcherRow}
        >
          {state.children.map((child) => {
            const isCurrent = child.id === targetChild.id;
            return (
              <Pressable
                key={child.id}
                onPress={() => {
                  selectChild(child.id);
                  navigation.setParams({ childId: child.id });
                }}
                style={[
                  styles.switcherChip,
                  {
                    backgroundColor: isCurrent
                      ? child.avatarColor
                      : theme.colors.surface,
                    borderColor: isCurrent
                      ? child.avatarColor
                      : theme.colors.border,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <PlayText
                  variant="label"
                  color={isCurrent ? '#FFFFFF' : theme.colors.text}
                >
                  {child.name}
                </PlayText>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <GradientBanner gradient="lavenderMint" padding={18}>
        <View style={styles.heroRow}>
          <View
            style={[styles.avatar, { backgroundColor: targetChild.avatarColor }]}
          >
            {targetChild.avatarIcon ? (
              <Ionicons
                name={targetChild.avatarIcon as keyof typeof Ionicons.glyphMap}
                size={26}
                color="#FFFFFF"
              />
            ) : (
              <PlayText variant="title" color="#FFFFFF">
                {targetChild.name.slice(0, 1).toUpperCase()}
              </PlayText>
            )}
          </View>
          <View style={styles.flex}>
            <PlayText variant="title">{targetChild.name}</PlayText>
            <PlayText variant="bodyStrong" tone="primary">
              {formatAgeLabel(targetChild.dateOfBirth)} • Stage {ageBand.label}
            </PlayText>
            <PlayText variant="caption" tone="muted">
              Born {targetChild.dateOfBirth} • {ageBand.summary}
            </PlayText>
          </View>
        </View>
      </GradientBanner>

      <ResponsiveGrid maxColumns={2} gap={10}>
        <PlayCard variant="mint" shadow="none" padding={14}>
          <View style={styles.statRow}>
            <PlayIcon name="trophy-outline" tone="mint" size="sm" />
            <View style={styles.flex}>
              <PlayText variant="title">{achievedMilestones.length}</PlayText>
              <PlayText variant="caption" tone="muted">
                Achievements
              </PlayText>
            </View>
          </View>
        </PlayCard>

        <PlayCard variant="sky" shadow="none" padding={14}>
          <View style={styles.statRow}>
            <PlayIcon name="color-palette-outline" tone="sky" size="sm" />
            <View style={styles.flex}>
              <PlayText variant="title">{triedActivitiesCount}</PlayText>
              <PlayText variant="caption" tone="muted">
                Activities Tried
              </PlayText>
            </View>
          </View>
        </PlayCard>
      </ResponsiveGrid>

      <ProgressCard
        title={`${targetChild.name}’s Development Summary`}
        subtitle={`${overall.achieved} achieved • ${overall.emerging} emerging of ${overall.total} milestones`}
        percent={overall.percent}
      />

      <RewardSummaryBanner
        childName={targetChild.name}
        rewards={rewards}
        onPress={() => navigation.navigate('Rewards')}
      />

      <GardenBed
        childName={targetChild.name}
        plants={plants.length > 0 ? plants : buildGardenPlants(targetChild.id, state.milestoneRecords, 'all')}
        dbStatusMessage={gardenSyncStatus?.message}
        onRefreshDb={() => void syncActiveChildGarden()}
        onUpdateStatus={(milestoneId, nextStatus) =>
          setMilestoneStatus(milestoneId, nextStatus, undefined, targetChild.id)
        }
      />

      <DomainGardenSections
        domains={domains}
        onExploreDomain={(domain) =>
          navigation.navigate('CategoryExplorer', { domain })
        }
      />

      <View style={styles.sectionHeader}>
        <PlayText variant="heading">
          Age-Based Milestones ({ageBand.label})
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Saved strictly for {targetChild.name}
        </PlayText>
      </View>

      {ageMilestones.map((milestone) => {
        const status = getMilestoneStatus(
          state.milestoneRecords,
          targetChild.id,
          milestone.id
        );
        const record = getMilestoneRecord(
          state.milestoneRecords,
          targetChild.id,
          milestone.id
        );
        return (
          <MilestoneCard
            key={milestone.id}
            milestone={milestone}
            status={status}
            record={record}
            onSelectStatus={(nextStatus) =>
              setMilestoneStatus(
                milestone.id,
                nextStatus,
                undefined,
                targetChild.id
              )
            }
          />
        );
      })}

      <View style={styles.sectionHeader}>
        <PlayText variant="heading">
          Age-Based Activities ({ageBand.label})
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Recommended play ideas for {targetChild.name}
        </PlayText>
      </View>

      {ageActivities.map((activity) => {
        const rec =
          state.activityRecords[makeActivityKey(targetChild.id, activity.id)];
        return (
          <ActivityCard
            key={activity.id}
            activity={activity}
            isTried={Boolean(rec?.isTried)}
            isFavorite={Boolean(rec?.isFavorite)}
            onPress={() =>
              navigation.navigate('ActivityDetail', { activityId: activity.id })
            }
            onToggleFavorite={() =>
              toggleActivityFavorite(activity.id, targetChild.id)
            }
          />
        );
      })}

      <View style={styles.sectionHeader}>
        <PlayText variant="heading">
          Recent Achievements ({achievedMilestones.length})
        </PlayText>
      </View>

      {achievedMilestones.length === 0 ? (
        <PlayCard variant="cream" shadow="none" padding={14}>
          <PlayText variant="body" tone="muted">
            Mark milestones as Achieved above to celebrate {targetChild.name}’s achievements here.
          </PlayText>
        </PlayCard>
      ) : (
        achievedMilestones.map((m) => {
          const rec = getMilestoneRecord(
            state.milestoneRecords,
            targetChild.id,
            m.id
          );
          const meta = DOMAIN_META[m.domain];
          return (
            <PlayCard key={m.id} variant="mint" shadow="none" padding={12}>
              <View style={styles.achievementRow}>
                <PlayIcon name="ribbon-outline" tone="mint" size="sm" />
                <View style={styles.flex}>
                  <PlayText variant="subheading">{m.title}</PlayText>
                  <PlayText variant="caption" tone="muted">
                    {meta.shortLabel} •{' '}
                    {rec?.achievedDate
                      ? `Achieved ${rec.achievedDate}`
                      : 'Achieved'}
                  </PlayText>
                </View>
              </View>
            </PlayCard>
          );
        })
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  switcherRow: {
    gap: 8,
    paddingVertical: 2,
  },
  switcherChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionHeader: {
    gap: 2,
    marginTop: 4,
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});
