import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ChildRewardsSummary } from '../../services/rewardService';
import { useTheme } from '../../theme';
import { GradientBanner, PlayIcon, PlayText } from '../ui';

interface RewardSummaryBannerProps {
  childName: string;
  rewards: ChildRewardsSummary;
  onPress?: () => void;
}

export function RewardSummaryBanner({
  childName,
  rewards,
  onPress,
}: RewardSummaryBannerProps) {
  const theme = useTheme();

  const content = (
    <GradientBanner gradient="peachSky" padding={16}>
      <View style={styles.row}>
        <PlayIcon name="star" tone="peach" size="md" />
        <View style={styles.flex}>
          <PlayText variant="overline" tone="primary">
            {rewards.levelName.toUpperCase()}
          </PlayText>
          <PlayText variant="heading">
            {rewards.totalStars} Collectible Stars ★
          </PlayText>
          <PlayText variant="caption" tone="muted">
            {childName} unlocked {rewards.unlockedCount}/{rewards.badges.length} badges
          </PlayText>
        </View>
        {onPress ? (
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.textMuted}
          />
        ) : null}
      </View>

      <View
        style={[
          styles.track,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${Math.max(4, rewards.levelProgressPercent)}%`,
              backgroundColor: theme.colors.primary,
              borderRadius: theme.radius.pill,
            },
          ]}
        />
      </View>
    </GradientBanner>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  track: {
    height: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
