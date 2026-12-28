import React from 'react';
import { StyleSheet, View } from 'react-native';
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
import { useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

export function ActivityDetailScreen() {
  const theme = useTheme();
  const route = useRoute<RouteProp<RootStackParamList, 'ActivityDetail'>>();
  const { activeChild, state, toggleActivityTried, toggleActivityFavorite } =
    usePlayPath();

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

  return (
    <ScreenContainer>
      <GradientBanner gradient={cfg.gradient} padding={20}>
        <View style={styles.heroRow}>
          <ActivityIllustration domain={activity.domain} size="lg" />
          <View style={styles.heroText}>
            <PlayText variant="overline" color={cfg.accentColor}>
              {domain.shortLabel} • {activity.ageBand} •{' '}
              {activity.durationMinutes} min
            </PlayText>
            <PlayText variant="title">{activity.title}</PlayText>
          </View>
        </View>
        <PlayText variant="body" tone="muted">
          {activity.description}
        </PlayText>
      </GradientBanner>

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
        <PlayText variant="subheading">Step-by-Step Instructions</PlayText>
        {activity.steps.map((step, idx) => (
          <View key={step} style={styles.listRow}>
            <View
              style={[
                styles.stepBadge,
                { backgroundColor: theme.colors.primarySoft },
              ]}
            >
              <PlayText variant="label" tone="primary">
                {idx + 1}
              </PlayText>
            </View>
            <PlayText variant="body" tone="muted" style={styles.flex}>
              {step}
            </PlayText>
          </View>
        ))}
      </PlayCard>

      <View style={styles.actions}>
        <PlayButton
          label={rec?.isTried ? 'Tried ✓' : 'Mark as Tried'}
          leftIcon={rec?.isTried ? 'checkmark-done' : 'checkmark-outline'}
          variant={rec?.isTried ? 'secondary' : 'gradient'}
          gradient="hero"
          onPress={() => toggleActivityTried(activity.id)}
          style={styles.flex}
        />

        <PlayButton
          label={rec?.isFavorite ? 'Saved' : 'Favorite'}
          leftIcon={rec?.isFavorite ? 'heart' : 'heart-outline'}
          variant="outline"
          onPress={() => toggleActivityFavorite(activity.id)}
          style={styles.flex}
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
    gap: 4,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
