import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DOMAIN_META } from '../data/ageBands';
import { formatMilestoneTimestamp } from '../services/milestoneService';
import { LearningActivity } from '../types/models';
import { useTheme } from '../theme';
import { ActivityIllustration } from './activities/ActivityIllustration';
import { PlayCard, PlayText } from './ui';

interface ActivityCardProps {
  activity: LearningActivity;
  isTried: boolean;
  isFavorite: boolean;
  completedAt?: string;
  recommendationReason?: string;
  onPress: () => void;
  onToggleFavorite: () => void;
}

export function ActivityCard({
  activity,
  isTried,
  isFavorite,
  completedAt,
  recommendationReason,
  onPress,
  onToggleFavorite,
}: ActivityCardProps) {
  const theme = useTheme();
  const domain = DOMAIN_META[activity.domain];

  return (
    <PlayCard variant="surface" shadow="sm" padding={14} onPress={onPress}>
      <View style={styles.row}>
        <ActivityIllustration domain={activity.domain} size="sm" />

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <PlayText variant="label" color={domain.color} style={styles.meta}>
              {domain.shortLabel.toUpperCase()} • {activity.ageBand} •{' '}
              {activity.durationMinutes} min
            </PlayText>
            <Pressable onPress={onToggleFavorite} hitSlop={8}>
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={20}
                color={isFavorite ? '#B85D82' : theme.colors.textMuted}
              />
            </Pressable>
          </View>

          <PlayText variant="subheading">{activity.title}</PlayText>
          <PlayText variant="body" tone="muted" numberOfLines={2}>
            {activity.description}
          </PlayText>

          {recommendationReason ? (
            <View
              style={[
                styles.reasonPill,
                {
                  backgroundColor: theme.colors.lavenderSoft,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <PlayText variant="caption" tone="primary">
                {recommendationReason}
              </PlayText>
            </View>
          ) : null}

          <View style={styles.footerRow}>
            <PlayText variant="caption" tone="subtle">
              {activity.materials.length} material
              {activity.materials.length === 1 ? '' : 's'} •{' '}
              {activity.steps.length} steps
            </PlayText>
            {isTried ? (
              <PlayText variant="caption" tone="success">
                {completedAt
                  ? `Completed ${formatMilestoneTimestamp(completedAt)}`
                  : 'Completed ✓'}
              </PlayText>
            ) : null}
          </View>
        </View>
      </View>
    </PlayCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  meta: {
    flex: 1,
  },
  reasonPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
});
