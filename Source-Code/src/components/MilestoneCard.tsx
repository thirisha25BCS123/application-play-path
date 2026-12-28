import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DOMAIN_META } from '../data/ageBands';
import { Milestone, MilestoneStatus } from '../types/models';
import { useTheme } from '../theme/ThemeContext';

interface MilestoneCardProps {
  milestone: Milestone;
  status: MilestoneStatus;
  onCycleStatus: () => void;
}

const STATUS_LABEL: Record<MilestoneStatus, string> = {
  not_yet: 'Not Yet',
  emerging: 'Emerging',
  achieved: 'Achieved',
};

export function MilestoneCard({
  milestone,
  status,
  onCycleStatus,
}: MilestoneCardProps) {
  const theme = useTheme();
  const domain = DOMAIN_META[milestone.domain];

  const badgeColor =
    status === 'achieved'
      ? theme.colors.success
      : status === 'emerging'
      ? theme.colors.warning
      : theme.colors.textMuted;

  return (
    <View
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
          {domain.shortLabel.toUpperCase()} • {milestone.ageBand}
        </Text>
        <Pressable
          onPress={onCycleStatus}
          style={[
            styles.badge,
            {
              borderColor: badgeColor,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text style={[theme.typography.label, { color: badgeColor }]}>
            {STATUS_LABEL[status]}
          </Text>
        </Pressable>
      </View>

      <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
        {milestone.title}
      </Text>
      <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>
        {milestone.description}
      </Text>
      <Text style={[theme.typography.caption, { color: theme.colors.primary }]}>
        Tip: {milestone.tip}
      </Text>
      {milestone.isRedFlagItem ? (
        <View
          style={[
            styles.flagNote,
            {
              backgroundColor: theme.colors.dangerSoft,
              borderRadius: theme.radius.sm,
            },
          ]}
        >
          <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
            Awareness check: consider discussing with your pediatrician if not yet observed.
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 14, borderWidth: 1, gap: 6 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1 },
  flagNote: { paddingHorizontal: 10, paddingVertical: 6, marginTop: 2 },
});
