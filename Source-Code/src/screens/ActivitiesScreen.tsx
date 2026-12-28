import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { DomainFilterBar } from '../components/DomainFilterBar';
import { ActivityCard } from '../components/ActivityCard';
import { EmptyState } from '../components/EmptyState';
import { PlayText } from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import {
  AGE_BANDS,
  calculateAgeInMonths,
  getAgeBandForMonths,
} from '../data/ageBands';
import { useTheme } from '../theme';
import { AgeBandId, DevelopmentDomain } from '../types/models';
import { getActivities, makeActivityKey } from '../services/activityService';
import { RootStackParamList } from '../navigation/types';

export function ActivitiesScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activeChild, state, toggleActivityFavorite } = usePlayPath();

  const childAgeBand = activeChild
    ? getAgeBandForMonths(calculateAgeInMonths(activeChild.dateOfBirth)).id
    : null;

  const [selectedBand, setSelectedBand] = useState<AgeBandId | 'all'>('all');
  const [selectedDomain, setSelectedDomain] = useState<
    DevelopmentDomain | 'all'
  >('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const activities = useMemo(
    () =>
      getActivities({
        ageBand: selectedBand,
        domain: selectedDomain,
        favoritesOnly,
        childId: activeChild?.id ?? null,
        records: state.activityRecords,
      }),
    [
      selectedBand,
      selectedDomain,
      favoritesOnly,
      activeChild?.id,
      state.activityRecords,
    ]
  );

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <PlayText variant="title">Activity Library</PlayText>
          <PlayText variant="caption" tone="muted">
            {activities.length} illustrated play & learning ideas (0–5 yrs)
          </PlayText>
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
          <PlayText
            variant="label"
            color={favoritesOnly ? '#FFFFFF' : theme.colors.text}
          >
            Favorites
          </PlayText>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bandRow}
      >
        <Pressable
          onPress={() => setSelectedBand('all')}
          style={[
            styles.bandChip,
            {
              backgroundColor:
                selectedBand === 'all'
                  ? theme.colors.primary
                  : theme.colors.surface,
              borderColor:
                selectedBand === 'all'
                  ? theme.colors.primary
                  : theme.colors.border,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <PlayText
            variant="label"
            color={selectedBand === 'all' ? '#FFFFFF' : theme.colors.text}
          >
            All Ages
          </PlayText>
        </Pressable>

        {childAgeBand ? (
          <Pressable
            onPress={() => setSelectedBand(childAgeBand)}
            style={[
              styles.bandChip,
              {
                backgroundColor:
                  selectedBand === childAgeBand
                    ? theme.colors.secondary
                    : theme.colors.mintSoft,
                borderColor: theme.colors.secondary,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <PlayText
              variant="label"
              color={
                selectedBand === childAgeBand
                  ? '#FFFFFF'
                  : theme.colors.secondary
              }
            >
              {activeChild?.name}’s Age
            </PlayText>
          </Pressable>
        ) : null}

        {AGE_BANDS.map((band) => {
          const active = selectedBand === band.id;
          return (
            <Pressable
              key={band.id}
              onPress={() => setSelectedBand(band.id)}
              style={[
                styles.bandChip,
                {
                  backgroundColor: active
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: active
                    ? theme.colors.primary
                    : theme.colors.border,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <PlayText
                variant="label"
                color={active ? '#FFFFFF' : theme.colors.text}
              >
                {band.label}
              </PlayText>
            </Pressable>
          );
        })}
      </ScrollView>

      <DomainFilterBar selected={selectedDomain} onSelect={setSelectedDomain} />

      {activities.length === 0 ? (
        <EmptyState
          icon="color-palette-outline"
          title="No matching activities"
          description="Adjust your age band, development category, or favorite filter to browse more activities."
          actionLabel="Reset Filters"
          onAction={() => {
            setSelectedBand('all');
            setSelectedDomain('all');
            setFavoritesOnly(false);
          }}
        />
      ) : (
        activities.map((activity) => {
          const rec = activeChild
            ? state.activityRecords[
                makeActivityKey(activeChild.id, activity.id)
              ]
            : undefined;
          return (
            <ActivityCard
              key={activity.id}
              activity={activity}
              isTried={Boolean(rec?.isTried)}
              isFavorite={Boolean(rec?.isFavorite)}
              onPress={() =>
                navigation.navigate('ActivityDetail', {
                  activityId: activity.id,
                })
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
  flex: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  favChip: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
  bandRow: { gap: 8, paddingVertical: 2 },
  bandChip: { paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1 },
});
