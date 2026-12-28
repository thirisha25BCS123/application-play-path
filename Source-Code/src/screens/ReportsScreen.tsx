import React, { useMemo } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { ProgressCard } from '../components/ProgressCard';
import { EmptyState } from '../components/EmptyState';
import { DomainBarChart } from '../components/analytics/DomainBarChart';
import {
  GradientBanner,
  PlayButton,
  PlayCard,
  PlayIcon,
  PlayText,
  ResponsiveGrid,
} from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import { DOMAIN_META, formatAgeLabel } from '../data/ageBands';
import {
  buildTextReport,
  computeActivityAnalytics,
  computeDomainProgress,
  computeOverallProgress,
  getGuidanceItems,
} from '../services/reportService';
import { useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

export function ReportsScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activeChild, state } = usePlayPath();

  const overall = useMemo(
    () =>
      computeOverallProgress(activeChild?.id ?? null, state.milestoneRecords),
    [activeChild?.id, state.milestoneRecords]
  );

  const domains = useMemo(
    () =>
      computeDomainProgress(activeChild?.id ?? null, state.milestoneRecords),
    [activeChild?.id, state.milestoneRecords]
  );

  const activityStats = useMemo(
    () =>
      computeActivityAnalytics(activeChild?.id ?? null, state.activityRecords),
    [activeChild?.id, state.activityRecords]
  );

  const guidanceItems = useMemo(
    () => getGuidanceItems(activeChild?.id ?? null, state.milestoneRecords),
    [activeChild?.id, state.milestoneRecords]
  );

  const strongestDomain = useMemo(() => {
    if (domains.length === 0) return null;
    return [...domains].sort(
      (a, b) => b.completionPercent - a.completionPercent
    )[0];
  }, [domains]);

  const handleShare = async () => {
    const message = buildTextReport(activeChild, state.milestoneRecords);
    await Share.share({ message, title: 'PlayPath Progress Report' });
  };

  if (!activeChild) {
    return (
      <ScreenContainer>
        <PlayText variant="title">Analytics & Reports</PlayText>
        <EmptyState
          icon="bar-chart-outline"
          title="No child profile selected"
          description="Add a child profile to view 5-domain charts, milestone completion %, and developmental summaries."
          actionLabel="Add Child Profile"
          onAction={() => navigation.navigate('Profiles')}
        />
      </ScreenContainer>
    );
  }

  const totalSafe = Math.max(1, overall.total);
  const achievedFlex = overall.achieved / totalSafe;
  const emergingFlex = overall.emerging / totalSafe;
  const notYetFlex = overall.notYet / totalSafe;

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <PlayText variant="title">Analytics</PlayText>
          <PlayText variant="caption" tone="muted">
            {activeChild.name} • {formatAgeLabel(activeChild.dateOfBirth)}
          </PlayText>
        </View>
        <PlayButton
          label="Share"
          leftIcon="share-outline"
          variant="soft"
          size="sm"
          onPress={() => void handleShare()}
        />
      </View>

      <GradientBanner gradient="lavenderMint" padding={20}>
        <View style={styles.heroRow}>
          <View style={styles.flex}>
            <PlayText variant="overline" tone="primary">
              OVERALL COMPLETION
            </PlayText>
            <PlayText variant="display">{overall.percent}%</PlayText>
            <PlayText variant="body" tone="muted">
              {overall.achieved} achieved • {overall.emerging} emerging •{' '}
              {overall.notYet} not yet observed
            </PlayText>
          </View>
          <PlayIcon name="analytics-outline" tone="cream" size="lg" />
        </View>
      </GradientBanner>

      <ResponsiveGrid maxColumns={2} gap={10}>
        <PlayCard variant="mint" shadow="none" padding={14}>
          <View style={styles.kpiRow}>
            <PlayIcon name="checkmark-done-outline" tone="mint" size="sm" />
            <View style={styles.flex}>
              <PlayText variant="title">{overall.achieved}</PlayText>
              <PlayText variant="caption" tone="muted">
                Milestones Achieved
              </PlayText>
            </View>
          </View>
        </PlayCard>

        <PlayCard variant="peach" shadow="none" padding={14}>
          <View style={styles.kpiRow}>
            <PlayIcon name="trending-up-outline" tone="peach" size="sm" />
            <View style={styles.flex}>
              <PlayText variant="title">{overall.emerging}</PlayText>
              <PlayText variant="caption" tone="muted">
                Emerging Skills
              </PlayText>
            </View>
          </View>
        </PlayCard>

        <PlayCard variant="sky" shadow="none" padding={14}>
          <View style={styles.kpiRow}>
            <PlayIcon name="color-palette-outline" tone="sky" size="sm" />
            <View style={styles.flex}>
              <PlayText variant="title">{activityStats.triedCount}</PlayText>
              <PlayText variant="caption" tone="muted">
                Activities Completed
              </PlayText>
            </View>
          </View>
        </PlayCard>

        <PlayCard variant="lavender" shadow="none" padding={14}>
          <View style={styles.kpiRow}>
            <PlayIcon name="time-outline" tone="lavender" size="sm" />
            <View style={styles.flex}>
              <PlayText variant="title">{activityStats.totalMinutes}m</PlayText>
              <PlayText variant="caption" tone="muted">
                Play Time Logged
              </PlayText>
            </View>
          </View>
        </PlayCard>
      </ResponsiveGrid>

      <DomainBarChart
        domains={domains}
        onSelectDomain={(domain) =>
          navigation.navigate('CategoryExplorer', { domain })
        }
      />

      <PlayCard variant="surface" shadow="sm" padding={16}>
        <PlayText variant="subheading">Milestone Status Distribution</PlayText>
        <View
          style={[
            styles.stackedTrack,
            {
              backgroundColor: theme.colors.surfaceAlt,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          {achievedFlex > 0 ? (
            <View
              style={{
                flex: achievedFlex,
                backgroundColor: theme.colors.success,
              }}
            />
          ) : null}
          {emergingFlex > 0 ? (
            <View
              style={{
                flex: emergingFlex,
                backgroundColor: theme.colors.warning,
              }}
            />
          ) : null}
          {notYetFlex > 0 ? (
            <View
              style={{
                flex: notYetFlex,
                backgroundColor: theme.colors.border,
              }}
            />
          ) : null}
        </View>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: theme.colors.success },
              ]}
            />
            <PlayText variant="caption" tone="muted">
              Achieved ({overall.achieved})
            </PlayText>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: theme.colors.warning },
              ]}
            />
            <PlayText variant="caption" tone="muted">
              Emerging ({overall.emerging})
            </PlayText>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: theme.colors.border },
              ]}
            />
            <PlayText variant="caption" tone="muted">
              Not Yet ({overall.notYet})
            </PlayText>
          </View>
        </View>
      </PlayCard>

      <PlayText variant="heading">Domain Breakdown</PlayText>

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

      <PlayCard variant="cream" shadow="none" padding={16}>
        <PlayText variant="subheading" tone="primary">
          Development Summary
        </PlayText>
        <PlayText variant="body" tone="muted">
          {strongestDomain && strongestDomain.completionPercent > 0
            ? `${activeChild.name} shows strongest progress in ${DOMAIN_META[strongestDomain.domain].label} (${strongestDomain.completionPercent}%). `
            : `${activeChild.name}’s developmental log is ready. `}
          {activityStats.triedCount > 0
            ? `You have completed ${activityStats.triedCount} learning activit${activityStats.triedCount === 1 ? 'y' : 'ies'} (${activityStats.totalMinutes} minutes).`
            : 'Explore the Activity Library to add playful learning sessions.'}
        </PlayText>
      </PlayCard>

      <PlayCard
        variant={guidanceItems.length > 0 ? 'peach' : 'surface'}
        shadow="none"
        padding={16}
      >
        <PlayText
          variant="subheading"
          tone={guidanceItems.length > 0 ? 'danger' : 'default'}
        >
          Guidance & Awareness ({guidanceItems.length})
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Every child develops at their own pace. PlayPath supports early awareness only and is not a medical diagnosis. Consult a qualified pediatrician if you have ongoing concerns.
        </PlayText>
      </PlayCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  kpiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stackedTrack: {
    height: 14,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
