import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState } from '../components/EmptyState';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import { DOMAIN_META } from '../data/ageBands';
import { getActivityById, makeActivityKey } from '../services/activityService';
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
  const rec = activeChild
    ? state.activityRecords[makeActivityKey(activeChild.id, activity.id)]
    : undefined;

  return (
    <ScreenContainer>
      <Text style={[theme.typography.label, { color: domain.color }]}>
        {domain.label.toUpperCase()} • {activity.ageBand} • {activity.durationMinutes} min
      </Text>
      <Text style={[theme.typography.title, { color: theme.colors.text }]}>
        {activity.title}
      </Text>
      <Text style={[theme.typography.body, { color: theme.colors.textMuted }]}>
        {activity.benefit}
      </Text>

      <View
        style={[
          styles.section,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
          Materials Needed
        </Text>
        {activity.materials.map((item) => (
          <Text key={item} style={[theme.typography.body, { color: theme.colors.textMuted }]}>
            • {item}
          </Text>
        ))}
      </View>

      <View
        style={[
          styles.section,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.md,
          },
        ]}
      >
        <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
          How to Play
        </Text>
        {activity.steps.map((step, idx) => (
          <Text key={step} style={[theme.typography.body, { color: theme.colors.textMuted }]}>
            {idx + 1}. {step}
          </Text>
        ))}
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => toggleActivityTried(activity.id)}
          style={[
            styles.button,
            {
              backgroundColor: rec?.isTried
                ? theme.colors.success
                : theme.colors.primary,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text style={[theme.typography.label, { color: '#FFFFFF' }]}>
            {rec?.isTried ? 'Tried ✓' : 'Mark as Tried'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => toggleActivityFavorite(activity.id)}
          style={[
            styles.button,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderWidth: 1,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text style={[theme.typography.label, { color: theme.colors.text }]}>
            {rec?.isFavorite ? 'Remove Favorite' : 'Save Favorite'}
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: { padding: 14, borderWidth: 1, gap: 6 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  button: { flex: 1, paddingVertical: 12, alignItems: 'center' },
});
