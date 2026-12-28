import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState } from '../components/EmptyState';
import { RewardSummaryBanner } from '../components/rewards/RewardSummaryBanner';
import { BadgeTile } from '../components/rewards/BadgeTile';
import { PlayCard, PlayText, ResponsiveGrid } from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import { computeChildRewards } from '../services/rewardService';
import { RootStackParamList } from '../navigation/types';

export function RewardsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activeChild, state } = usePlayPath();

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

  if (!activeChild) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="star-outline"
          title="No child profile selected"
          description="Add a child profile to earn collectible stars, badges, and achievements."
          actionLabel="Add Child Profile"
          onAction={() => navigation.navigate('Profiles')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <PlayText variant="title">{activeChild.name}’s Rewards</PlayText>
      <PlayText variant="caption" tone="muted">
        Collect stars and unlock badges by tracking milestones, completing activities, and recording observations
      </PlayText>

      <RewardSummaryBanner childName={activeChild.name} rewards={rewards} />

      <ResponsiveGrid maxColumns={3} gap={10}>
        <PlayCard variant="mint" shadow="none" padding={12}>
          <PlayText variant="heading">{rewards.milestoneStars} ★</PlayText>
          <PlayText variant="caption" tone="muted">
            From Milestones
          </PlayText>
        </PlayCard>

        <PlayCard variant="sky" shadow="none" padding={12}>
          <PlayText variant="heading">{rewards.activityStars} ★</PlayText>
          <PlayText variant="caption" tone="muted">
            From Activities
          </PlayText>
        </PlayCard>

        <PlayCard variant="lavender" shadow="none" padding={12}>
          <PlayText variant="heading">{rewards.observationStars} ★</PlayText>
          <PlayText variant="caption" tone="muted">
            From Observations
          </PlayText>
        </PlayCard>
      </ResponsiveGrid>

      <View style={styles.sectionHeader}>
        <PlayText variant="heading">
          Collectible Badges ({rewards.unlockedCount}/{rewards.badges.length})
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Each unlocked badge grants bonus stars
        </PlayText>
      </View>

      <ResponsiveGrid maxColumns={2} gap={12}>
        {rewards.badges.map((badge) => (
          <BadgeTile key={badge.id} badge={badge} />
        ))}
      </ResponsiveGrid>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    gap: 2,
    marginTop: 4,
  },
});
