import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { ProgressCard } from '../components/ProgressCard';
import { EmptyState } from '../components/EmptyState';
import {
  PlayButton,
  PlayCard,
  PlayIcon,
  PlayText,
  ResponsiveGrid,
} from '../components/ui';
import { GardenBed } from '../components/garden/GardenBed';
import { DomainGardenSections } from '../components/garden/DomainGardenSections';
import { RewardSummaryBanner } from '../components/rewards/RewardSummaryBanner';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme';
import {
  calculateAgeInMonths,
  formatAgeLabel,
  getAgeBandForMonths,
} from '../data/ageBands';
import { buildGardenPlants } from '../services/gardenService';
import { computeChildRewards } from '../services/rewardService';
import {
  computeDomainProgress,
  computeOverallProgress,
  getGuidanceItems,
} from '../services/reportService';
import { RootStackParamList } from '../navigation/types';

export function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    activeChild,
    state,
    gardenSyncStatus,
    syncActiveChildGarden,
    setMilestoneStatus,
  } = usePlayPath();

  const [gardenScope, setGardenScope] = useState<'age_band' | 'all'>('age_band');

  const overall = computeOverallProgress(
    activeChild?.id ?? null,
    state.milestoneRecords
  );
  const domainProgress = useMemo(
    () =>
      computeDomainProgress(activeChild?.id ?? null, state.milestoneRecords),
    [activeChild?.id, state.milestoneRecords]
  );
  const guidanceItems = getGuidanceItems(
    activeChild?.id ?? null,
    state.milestoneRecords
  );

  const rewards = useMemo(
    () =>
      computeChildRewards({
        childId: activeChild?.id ?? null,
        milestoneRecords: state.milestoneRecords,
        activityRecords: state.activityRecords,
        observations: state.observations,
      }),
    [
      activeChild?.id,
      state.milestoneRecords,
      state.activityRecords,
      state.observations,
    ]
  );

  const ageBand = activeChild
    ? getAgeBandForMonths(calculateAgeInMonths(activeChild.dateOfBirth))
    : null;

  const gardenPlants = useMemo(() => {
    const scopeBand =
      gardenScope === 'age_band' && ageBand ? ageBand.id : 'all';
    const scoped = buildGardenPlants(
      activeChild?.id ?? null,
      state.milestoneRecords,
      scopeBand
    );
    // Fallback to all milestones if the child's exact age band has no seed items yet.
    if (scoped.length === 0) {
      return buildGardenPlants(
        activeChild?.id ?? null,
        state.milestoneRecords,
        'all'
      );
    }
    return scoped;
  }, [activeChild?.id, state.milestoneRecords, gardenScope, ageBand]);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <PlayText variant="title">PlayPath</PlayText>
          <PlayText variant="caption" tone="muted">
            Early childhood milestone garden (0–5 years)
          </PlayText>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => navigation.navigate('Profiles')}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Ionicons name="people-outline" size={20} color={theme.colors.text} />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Ionicons name="settings-outline" size={20} color={theme.colors.text} />
          </Pressable>
        </View>
      </View>

      {!activeChild ? (
        <EmptyState
          icon="flower-outline"
          title="Plant your child’s first garden"
          description="Add a child profile with date of birth to grow flowers for every milestone achieved."
          actionLabel="Add Child Profile"
          onAction={() => navigation.navigate('Profiles')}
        />
      ) : (
        <>
          <PlayCard
            variant="surface"
            shadow="sm"
            padding={14}
            onPress={() => navigation.navigate('Profiles')}
          >
            <View style={styles.childRow}>
              <View style={[styles.avatar, { backgroundColor: activeChild.avatarColor }]}>
                {activeChild.avatarIcon ? (
                  <Ionicons
                    name={activeChild.avatarIcon as keyof typeof Ionicons.glyphMap}
                    size={22}
                    color="#FFFFFF"
                  />
                ) : (
                  <PlayText variant="heading" color="#FFFFFF">
                    {activeChild.name.slice(0, 1).toUpperCase()}
                  </PlayText>
                )}
              </View>
              <View style={styles.flex}>
                <PlayText variant="heading">{activeChild.name}</PlayText>
                <PlayText variant="caption" tone="muted">
                  Age: {formatAgeLabel(activeChild.dateOfBirth)} • Stage {ageBand?.label}
                </PlayText>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={theme.colors.textMuted}
              />
            </View>
          </PlayCard>

          <ResponsiveGrid maxColumns={2} gap={10}>
            <PlayCard variant="lavender" shadow="none" padding={14}>
              <View style={styles.statRow}>
                <PlayIcon name="flower" tone="lavender" size="sm" />
                <View style={styles.flex}>
                  <PlayText variant="title">{overall.achieved}</PlayText>
                  <PlayText variant="caption" tone="muted">
                    Completed Milestones
                  </PlayText>
                </View>
              </View>
            </PlayCard>

            <PlayCard variant="peach" shadow="none" padding={14}>
              <View style={styles.statRow}>
                <PlayIcon name="leaf-outline" tone="peach" size="sm" />
                <View style={styles.flex}>
                  <PlayText variant="title">{overall.emerging}</PlayText>
                  <PlayText variant="caption" tone="muted">
                    Growing Sprouts
                  </PlayText>
                </View>
              </View>
            </PlayCard>
          </ResponsiveGrid>

          <ProgressCard
            title="Development Progress"
            subtitle={`${overall.achieved} achieved • ${overall.emerging} emerging of ${overall.total} milestones`}
            percent={overall.percent}
          />

          <RewardSummaryBanner
            childName={activeChild.name}
            rewards={rewards}
            onPress={() => navigation.navigate('Rewards')}
          />

          <View style={styles.scopeRow}>
            <PlayButton
              label={`Stage (${ageBand?.label ?? 'Current'})`}
              variant={gardenScope === 'age_band' ? 'primary' : 'outline'}
              size="sm"
              onPress={() => setGardenScope('age_band')}
              style={styles.flex}
            />
            <PlayButton
              label="Full Garden (0–5y)"
              variant={gardenScope === 'all' ? 'primary' : 'outline'}
              size="sm"
              onPress={() => setGardenScope('all')}
              style={styles.flex}
            />
          </View>

          <GardenBed
            childName={activeChild.name}
            plants={gardenPlants}
            dbStatusMessage={gardenSyncStatus?.message}
            onRefreshDb={() => void syncActiveChildGarden()}
            onUpdateStatus={(milestoneId, nextStatus) =>
              setMilestoneStatus(milestoneId, nextStatus)
            }
          />

          <DomainGardenSections
            domains={domainProgress}
            onExploreDomain={(domain) =>
              navigation.navigate('CategoryExplorer', { domain })
            }
          />

          <PlayCard variant="cream" shadow="none" padding={14}>
            <PlayText variant="subheading" tone="primary">
              Stage Focus: {ageBand?.label}
            </PlayText>
            <PlayText variant="body" tone="muted">
              {ageBand?.summary}. Every milestone you complete blooms a new flower in {activeChild.name}’s garden.
            </PlayText>
          </PlayCard>

          {guidanceItems.length > 0 ? (
            <PlayCard variant="peach" shadow="none" padding={14}>
              <PlayText variant="subheading" tone="danger">
                Developmental Awareness ({guidanceItems.length})
              </PlayText>
              <PlayText variant="body" tone="muted">
                Some key milestones are still seeds. Review them in Reports for guidance on when to check in with your pediatrician.
              </PlayText>
            </PlayCard>
          ) : null}
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconButton: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scopeRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
