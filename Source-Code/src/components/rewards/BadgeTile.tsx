import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RewardBadge } from '../../services/rewardService';
import { useTheme } from '../../theme';
import { PlayCard, PlayIcon, PlayText } from '../ui';

interface BadgeTileProps {
  badge: RewardBadge;
}

export function BadgeTile({ badge }: BadgeTileProps) {
  const theme = useTheme();
  const variant = badge.unlocked ? badge.tone : 'surface';

  return (
    <PlayCard
      variant={variant}
      shadow={badge.unlocked ? 'sm' : 'none'}
      padding={14}
      style={{
        opacity: badge.unlocked ? 1 : 0.68,
        borderColor: badge.unlocked ? 'transparent' : theme.colors.border,
      }}
    >
      <View style={styles.topRow}>
        <PlayIcon
          name={badge.icon as keyof typeof Ionicons.glyphMap}
          tone={badge.unlocked ? badge.tone : 'neutral'}
          size="md"
        />
        <View
          style={[
            styles.starPill,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <PlayText
            variant="caption"
            tone={badge.unlocked ? 'primary' : 'muted'}
          >
            +{badge.bonusStars} ★
          </PlayText>
        </View>
      </View>

      <PlayText variant="subheading">{badge.title}</PlayText>
      <PlayText variant="caption" tone="muted">
        {badge.description}
      </PlayText>

      <PlayText
        variant="label"
        tone={badge.unlocked ? 'success' : 'subtle'}
      >
        {badge.unlocked ? 'Unlocked ✓' : 'Locked'}
      </PlayText>
    </PlayCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  starPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
