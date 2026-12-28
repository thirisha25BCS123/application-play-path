import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { PlayCard, PlayText } from './ui';

interface ProgressCardProps {
  title: string;
  subtitle?: string;
  percent: number;
  accentColor?: string;
}

export function ProgressCard({
  title,
  subtitle,
  percent,
  accentColor,
}: ProgressCardProps) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(100, percent));
  const barColor = accentColor ?? theme.colors.primary;

  return (
    <PlayCard variant="surface" shadow="sm">
      <View style={styles.row}>
        <PlayText variant="subheading" style={styles.title}>
          {title}
        </PlayText>
        <PlayText variant="subheading" color={barColor}>
          {clamped}%
        </PlayText>
      </View>
      {subtitle ? (
        <PlayText variant="caption" tone="muted">
          {subtitle}
        </PlayText>
      ) : null}
      <View
        style={[
          styles.track,
          { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: barColor,
              borderRadius: theme.radius.pill,
            },
          ]}
        />
      </View>
    </PlayCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1 },
  track: { height: 10, overflow: 'hidden' },
  fill: { height: '100%' },
});
