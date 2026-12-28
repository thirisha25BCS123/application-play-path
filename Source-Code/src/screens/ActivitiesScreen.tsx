import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { DomainFilterBar } from '../components/DomainFilterBar';
import { ActivityCard } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import { DevelopmentDomain } from '../types/models';
import { getActivities, makeActivityKey } from '../services/activityService';
import { RootStackParamList } from '../navigation/types';

export function ActivitiesScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activeChild, state, toggleActivityFavorite } = usePlayPath();
  const [selectedDomain, setSelectedDomain] = useState<DevelopmentDomain | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const activities = useMemo(
    () =>
      getActivities({
        domain: selectedDomain,
        favoritesOnly,
        childId: activeChild?.id ?? null,
        records: state.activityRecords,
      }),
    [selectedDomain, favoritesOnly, activeChild?.id, state.activityRecords]
  );

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View>
          <Text style={[theme.typography.title, { color: theme.colors.text }]}>
            Activities
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            Playful, age-appropriate learning ideas
          </Text>
        </View>
        <Pressable
          onPress={() => setFavoritesOnly((prev) => !prev)}
          style={[
            styles.favChip,
            {
              backgroundColor: favoritesOnly
                ? theme.colors.primary
                : theme.colors.surface,
              borderColor: favoritesOnly
                ? theme.colors.primary
                : theme.colors.border,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text
            style={[
              theme.typography.label,
              { color: favoritesOnly ? '#FFFFFF' : theme.colors.text },
            ]}
          >
            Favorites
          </Text>
        </Pressable>
      </View>

      <DomainFilterBar selected={selectedDomain} onSelect={setSelectedDomain} />

      {activities.length === 0 ? (
        <EmptyState
          icon="color-palette-outline"
          title="No matching activities"
          description="Adjust your domain filter or favorite toggle to browse more activities."
        />
      ) : (
        activities.map((activity) => {
          const rec = activeChild
            ? state.activityRecords[makeActivityKey(activeChild.id, activity.id)]
            : undefined;
          return (
            <ActivityCard
              key={activity.id}
              activity={activity}
              isTried={Boolean(rec?.isTried)}
              isFavorite={Boolean(rec?.isFavorite)}
              onPress={() =>
                navigation.navigate('ActivityDetail', { activityId: activity.id })
              }
              onToggleFavorite={() => toggleActivityFavorite(activity.id)}
            />
          );
        })
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  favChip: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
});
