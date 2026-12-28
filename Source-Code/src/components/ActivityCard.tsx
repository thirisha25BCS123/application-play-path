import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DOMAIN_META } from '../data/ageBands';
import { LearningActivity } from '../types/models';
import { useTheme } from '../theme/ThemeContext';

interface ActivityCardProps {
  activity: LearningActivity;
  isTried: boolean;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
}

export function ActivityCard({
  activity,
  isTried,
  isFavorite,
  onPress,
  onToggleFavorite,
}: ActivityCardProps) {
  const theme = useTheme();
  const domain = DOMAIN_META[activity.domain];

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.md,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[theme.typography.label, { color: domain.color }]}>
          {domain.shortLabel.toUpperCase()} • {activity.ageBand} • {activity.durationMinutes} min
        </Text>
        <Pressable onPress={onToggleFavorite} hitSlop={8}>
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? '#D9467A' : theme.colors.textMuted}
          />
        </Pressable>
      </View>

      <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
        {activity.title}
      </Text>
      <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>
        {activity.benefit}
      </Text>
      {isTried ? (
        <Text style={[theme.typography.caption, { color: theme.colors.success }]}>
          Marked as tried
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderWidth: 1, gap: 6 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
