import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DOMAIN_META } from '../../data/ageBands';
import { DevelopmentDomain, DomainProgress } from '../../types/models';
import { useTheme } from '../../theme';
import { PlayCard, PlayText, ResponsiveGrid } from '../ui';
import {
  DOMAIN_GARDEN_CONFIG,
  DomainGardenIllustration,
} from './DomainGardenIllustration';

interface DomainGardenSectionsProps {
  domains: DomainProgress[];
  onExploreDomain: (domain: DevelopmentDomain) => void;
}

export function DomainGardenSections({
  domains,
  onExploreDomain,
}: DomainGardenSectionsProps) {
  const theme = useTheme();

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <PlayText variant="heading">Explore Garden Sections</PlayText>
        <PlayText variant="caption" tone="muted">
          Tap any development area to explore milestones & play ideas
        </PlayText>
      </View>

      <ResponsiveGrid maxColumns={2} gap={12}>
        {domains.map((progress) => {
          const meta = DOMAIN_META[progress.domain];
          const cfg = DOMAIN_GARDEN_CONFIG[progress.domain];
          const cardBg = theme.colors[cfg.cardBgKey];

          return (
            <PlayCard
              key={progress.domain}
              variant="surface"
              shadow="sm"
              padding={14}
              onPress={() => onExploreDomain(progress.domain)}
              style={{
                backgroundColor: cardBg,
                borderColor: cfg.accentColor,
                borderWidth: 1,
              }}
            >
              <View style={styles.cardTop}>
                <DomainGardenIllustration domain={progress.domain} size="sm" />
                <View style={styles.titleBlock}>
                  <PlayText variant="overline" color={cfg.accentColor}>
                    {cfg.gardenName}
                  </PlayText>
                  <PlayText variant="subheading">{meta.shortLabel}</PlayText>
                  <PlayText variant="caption" tone="muted" numberOfLines={2}>
                    {cfg.tagline}
                  </PlayText>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={cfg.accentColor}
                />
              </View>

              <View style={styles.progressWrap}>
                <View style={styles.progressLabelRow}>
                  <PlayText variant="caption" tone="muted">
                    {progress.achieved} bloomed • {progress.emerging} growing
                  </PlayText>
                  <PlayText variant="label" color={cfg.accentColor}>
                    {progress.completionPercent}%
                  </PlayText>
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
                        width: `${Math.max(4, progress.completionPercent)}%`,
                        backgroundColor: cfg.accentColor,
                        borderRadius: theme.radius.pill,
                      },
                    ]}
                  />
                </View>
              </View>
            </PlayCard>
          );
        })}
      </ResponsiveGrid>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  header: { gap: 2 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  progressWrap: {
    gap: 6,
    marginTop: 4,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  track: {
    height: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
