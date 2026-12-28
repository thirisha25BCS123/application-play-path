import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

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
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
        },
      ]}
    >
      <View style={styles.row}>
        <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
          {title}
        </Text>
        <Text style={[theme.typography.subheading, { color: barColor }]}>
          {clamped}%
        </Text>
      </View>
      {subtitle ? (
        <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
          {subtitle}
        </Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderWidth: 1, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { height: 10, overflow: 'hidden' },
  fill: { height: '100%' },
});
