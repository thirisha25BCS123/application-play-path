import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState } from '../components/EmptyState';
import { ActivityIllustration } from '../components/activities/ActivityIllustration';
import { DOMAIN_GARDEN_CONFIG } from '../components/garden/DomainGardenIllustration';
import {
  GradientBanner,
  PlayButton,
  PlayCard,
  PlayText,
} from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import { DOMAIN_META } from '../data/ageBands';
import { getActivityById, makeActivityKey } from '../services/activityService';
import { formatMilestoneTimestamp } from '../services/milestoneService';
import { useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

export function ActivityDetailScreen() {
  const theme = useTheme();
  const route = useRoute<RouteProp<RootStackParamList, 'ActivityDetail'>>();
  const { activeChild, state, toggleActivityTried, toggleActivityFavorite } =
    usePlayPath();

  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>(
    {}
  );

  const activity = getActivityById(route.params.activityId);
  if (!activity) {
    return (
      <ScreenContainer>
        <EmptyState
          icon="alert-circle-outline"
          title="Activity not found"
          description="This activity may have been removed."
        />
      </ScreenContainer>
    );
  }

  const domain = DOMAIN_META[activity.domain];
  const cfg = DOMAIN_GARDEN_CONFIG[activity.domain];
  const rec = activeChild
    ? state.activityRecords[makeActivityKey(activeChild.id, activity.id)]
    : undefined;

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const checkedCount = activity.steps.filter((_, i) => completedSteps[i]).length;

  return (
    <ScreenContainer>
      <GradientBanner gradient={cfg.gradient} padding={20}>
        <View style={styles.heroRow}>
          <ActivityIllustration domain={activity.domain} size="lg" />
          <View style={styles.heroText}>
            <PlayText variant="overline" color={cfg.accentColor}>
              {domain.shortLabel} • {activity.ageBand}
            </PlayText>
            <PlayText variant="title">{activity.title}</PlayText>
            <View style={styles.metaPills}>
              <View
                style={[
                  styles.durationPill,
                  {
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <Ionicons
                  name="time-outline"
                  size={14}
                  color={cfg.accentColor}
                />
                <PlayText variant="label" color={cfg.accentColor}>
                  ~{activity.durationMinutes} min
                </PlayText>
              </View>
              <View
                style={[
                  styles.durationPill,
                  {
                    backgroundColor: theme.colors.surface,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <Ionicons
                  name="list-outline"
                  size={14}
                  color={theme.colors.textMuted}
                />
                <PlayText variant="label" tone="muted">
                  {activity.steps.length} steps
                </PlayText>
              </View>
            </View>
          </View>
        </View>
        <PlayText variant="body" tone="muted">
          {activity.description}
        </PlayText>
      </GradientBanner>

      {rec?.isTried ? (
        <PlayCard variant="mint" shadow="none" padding={14}>
          <View style={styles.completedBanner}>
            <Ionicons
              name="checkmark-circle"
              size={22}
              color={theme.colors.success}
            />
            <View style={styles.flex}>
              <PlayText variant="subheading" tone="success">
                Activity Completed
              </PlayText>
              <PlayText variant="caption" tone="muted">
                {rec.lastTriedAt
                  ? `Completed on ${formatMilestoneTimestamp(rec.lastTriedAt)}`
                  : 'Recorded in your child’s timeline'}
              </PlayText>
            </View>
          </View>
        </PlayCard>
      ) : null}

      <PlayCard variant="cream" shadow="none" padding={14}>
        <PlayText variant="label" tone="primary">
          Developmental Benefit
        </PlayText>
        <PlayText variant="body">{activity.benefit}</PlayText>
      </PlayCard>

      <PlayCard variant="surface" shadow="sm" padding={16}>
        <PlayText variant="subheading">Materials Needed</PlayText>
        {activity.materials.map((item) => (
          <View key={item} style={styles.listRow}>
            <Ionicons
              name="checkmark-circle-outline"
              size={18}
              color={cfg.accentColor}
            />
            <PlayText variant="body" tone="muted" style={styles.flex}>
              {item}
            </PlayText>
          </View>
        ))}
      </PlayCard>

      <PlayCard variant="surface" shadow="sm" padding={16}>
        <View style={styles.stepsHeader}>
          <PlayText variant="subheading">Step-by-Step Instructions</PlayText>
          <PlayText variant="caption" color={cfg.accentColor}>
            {checkedCount}/{activity.steps.length} done
          </PlayText>
        </View>

        {activity.steps.map((step, idx) => {
          const done = Boolean(completedSteps[idx]);
          return (
            <Pressable
              key={step}
              onPress={() => toggleStep(idx)}
              style={[
                styles.stepRow,
                {
                  backgroundColor: done
                    ? theme.colors.mintSoft
                    : theme.colors.surfaceAlt,
                  borderRadius: theme.radius.md,
                },
              ]}
            >
              <View
                style={[
                  styles.stepBadge,
                  {
                    backgroundColor: done
                      ? theme.colors.success
                      : theme.colors.primarySoft,
                  },
                ]}
              >
                {done ? (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                ) : (
                  <PlayText variant="label" tone="primary">
                    {idx + 1}
                  </PlayText>
                )}
              </View>
              <PlayText
                variant="body"
                tone={done ? 'default' : 'muted'}
                style={[styles.flex, done && styles.stepDoneText]}
              >
                {step}
              </PlayText>
            </Pressable>
          );
        })}
      </PlayCard>

      <View style={styles.actions}>
        <PlayButton
          label={rec?.isTried ? 'Completed ✓' : 'Complete Activity'}
          leftIcon={rec?.isTried ? 'checkmark-done' : 'checkmark-circle-outline'}
          variant={rec?.isTried ? 'secondary' : 'gradient'}
          gradient="hero"
          onPress={() => toggleActivityTried(activity.id)}
          style={styles.flex}
        />

        <PlayButton
          label={rec?.isFavorite ? 'Favorited' : 'Save'}
          leftIcon={rec?.isFavorite ? 'heart' : 'heart-outline'}
          variant="outline"
          onPress={() => toggleActivityFavorite(activity.id)}
          style={styles.favBtn}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroText: {
    flex: 1,
    gap: 6,
  },
  metaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDoneText: {
    textDecorationLine: 'line-through',
    opacity: 0.75,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  favBtn: {
    minWidth: 112,
  },
});
