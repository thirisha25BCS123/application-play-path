import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { DOMAIN_META } from '../../data/ageBands';
import { DevelopmentDomain, DomainProgress } from '../../types/models';
import { useTheme } from '../../theme';
import { PlayCard, PlayText } from '../ui';

interface DomainBarChartProps {
  domains: DomainProgress[];
  onSelectDomain?: (domain: DevelopmentDomain) => void;
}

const CHART_HEIGHT = 136;

export function DomainBarChart({
  domains,
  onSelectDomain,
}: DomainBarChartProps) {
  const theme = useTheme();

  return (
    <PlayCard variant="surface" shadow="sm" padding={16}>
      <View style={styles.header}>
        <PlayText variant="subheading">Five-Domain Progress Chart</PlayText>
        <PlayText variant="caption" tone="muted">
          Tap a bar to explore category
        </PlayText>
      </View>

      <View style={styles.chartArea}>
        {domains.map((item) => {
          const meta = DOMAIN_META[item.domain];
          const barHeight = Math.max(
            10,
            Math.round((item.completionPercent / 100) * CHART_HEIGHT)
          );

          return (
            <Pressable
              key={item.domain}
              onPress={() => onSelectDomain?.(item.domain)}
              style={styles.col}
            >
              <PlayText variant="label" color={meta.color}>
                {item.completionPercent}%
              </PlayText>
              <View
                style={[
                  styles.barTrack,
                  {
                    height: CHART_HEIGHT,
                    backgroundColor: theme.colors.surfaceAlt,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <View
                  style={[
                    styles.barFill,
                    {
                      height: barHeight,
                      backgroundColor: meta.color,
                      borderRadius: theme.radius.md,
                    },
                  ]}
                />
              </View>
              <PlayText variant="caption" align="center" numberOfLines={1}>
                {meta.shortLabel}
              </PlayText>
            </Pressable>
          );
        })}
      </View>
    </PlayCard>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 2,
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 8,
  },
  col: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barTrack: {
    width: '100%',
    maxWidth: 42,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
  },
});
