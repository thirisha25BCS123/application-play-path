import React from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { ProgressCard } from '../components/ProgressCard';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import { DOMAIN_META } from '../data/ageBands';
import {
  buildTextReport,
  computeDomainProgress,
  computeOverallProgress,
  getGuidanceItems,
} from '../services/reportService';

export function ReportsScreen() {
  const theme = useTheme();
  const { activeChild, state } = usePlayPath();

  const overall = computeOverallProgress(
    activeChild?.id ?? null,
    state.milestoneRecords
  );
  const domains = computeDomainProgress(
    activeChild?.id ?? null,
    state.milestoneRecords
  );
  const guidanceItems = getGuidanceItems(
    activeChild?.id ?? null,
    state.milestoneRecords
  );

  const handleShare = async () => {
    const message = buildTextReport(activeChild, state.milestoneRecords);
    await Share.share({ message, title: 'PlayPath Progress Report' });
  };

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View>
          <Text style={[theme.typography.title, { color: theme.colors.text }]}>
            Reports
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            Developmental growth summary across 5 domains
          </Text>
        </View>
        <Pressable
          onPress={handleShare}
          style={[
            styles.shareBtn,
            { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill },
          ]}
        >
          <Text style={[theme.typography.label, { color: '#FFFFFF' }]}>
            Share
          </Text>
        </Pressable>
      </View>

      <ProgressCard
        title={activeChild ? `${activeChild.name}'s Overall Progress` : 'Overall Progress'}
        subtitle={`${overall.achieved} achieved • ${overall.emerging} emerging • ${overall.total} total`}
        percent={overall.percent}
      />

      {domains.map((item) => {
        const meta = DOMAIN_META[item.domain];
        return (
          <ProgressCard
            key={item.domain}
            title={meta.label}
            subtitle={`${item.achieved} achieved • ${item.emerging} emerging • ${item.notYet} not yet observed`}
            percent={item.completionPercent}
            accentColor={meta.color}
          />
        );
      })}

      <View
        style={[
          styles.disclaimerCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
          Guidance & Awareness ({guidanceItems.length})
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
          Every child grows at a unique pace. PlayPath supports awareness only and is not a medical diagnosis. Discuss any persistent concerns with a qualified pediatrician.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  shareBtn: { paddingHorizontal: 16, paddingVertical: 8 },
  disclaimerCard: { padding: 14, borderWidth: 1, gap: 6 },
});
