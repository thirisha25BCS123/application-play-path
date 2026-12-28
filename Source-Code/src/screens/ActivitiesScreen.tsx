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
import {
  getActivities,
  getCompletedActivityHistory,
  getRecommendedActivities,
  makeActivityKey,
} from '../services/activityService';
import { RootStackParamList } from '../navigation/types';

type LibraryTab = 'all' | 'recommended' | 'favorites' | 'completed';

export function ActivitiesScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activeChild, state, toggleActivityFavorite } = usePlayPath();

  const childAgeBand = activeChild
    ? getAgeBandForMonths(calculateAgeInMonths(activeChild.dateOfBirth)).id
    : null;

  const [libraryTab, setLibraryTab] = useState<LibraryTab>('all');
  const [selectedBand, setSelectedBand] = useState<AgeBandId | 'all'>('all');
  const [selectedDomain, setSelectedDomain] = useState<
    DevelopmentDomain | 'all'
  >('all');

  const recommended = useMemo(
    () =>
      getRecommendedActivities({
        child: activeChild,
        milestoneRecords: state.milestoneRecords,
        activityRecords: state.activityRecords,
        limit: 5,
      }),
    [activeChild, state.milestoneRecords, state.activityRecords]
  );

  const completedHistory = useMemo(
    () =>
      getCompletedActivityHistory(
        activeChild?.id ?? null,
        state.activityRecords
      ),
    [activeChild?.id, state.activityRecords]
  );

  const filteredActivities = useMemo(
    () =>
      getActivities({
        ageBand: selectedBand,
        domain: selectedDomain,
        favoritesOnly: libraryTab === 'favorites',
        childId: activeChild?.id ?? null,
        records: state.activityRecords,
      }),
    [
      selectedBand,
      selectedDomain,
      libraryTab,
      activeChild?.id,
      state.activityRecords,
    ]
  );

  const tabOptions: Array<{ id: LibraryTab; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'recommended', label: 'Recommended' },
    { id: 'favorites', label: 'Favorites' },
    { id: 'completed', label: `Completed (${completedHistory.length})` },
  ];

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <PlayText variant="title">Activity Library</PlayText>
          <PlayText variant="caption" tone="muted">
            Age-matched play ideas, favorites, and completed history
          </PlayText>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.bandRow}
      >
        {tabOptions.map((tab) => {
          const active = libraryTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => setLibraryTab(tab.id)}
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
                {tab.label}
              </PlayText>
            </Pressable>
          );
        })}
      </ScrollView>

      {libraryTab === 'recommended' ? (
        !activeChild ? (
          <EmptyState
            icon="sparkles-outline"
            title="Add a child profile for recommendations"
            description="PlayPath tailors activity recommendations to your child's age and developmental domains."
            actionLabel="Add Child Profile"
            onAction={() => navigation.navigate('Profiles')}
          />
        ) : (
          recommended.map(({ activity, reason }) => {
            const rec =
              state.activityRecords[
                makeActivityKey(activeChild.id, activity.id)
              ];
            return (
              <ActivityCard
                key={activity.id}
                activity={activity}
                isTried={Boolean(rec?.isTried)}
                isFavorite={Boolean(rec?.isFavorite)}
                completedAt={rec?.lastTriedAt}
                recommendationReason={reason}
                onPress={() =>
                  navigation.navigate('ActivityDetail', {
                    activityId: activity.id,
                  })
                }
                onToggleFavorite={() => toggleActivityFavorite(activity.id)}
              />
            );
          })
        )
      ) : libraryTab === 'completed' ? (
        completedHistory.length === 0 ? (
          <EmptyState
            icon="checkmark-done-outline"
            title="No completed activities yet"
            description="Open any activity and tap Complete Activity to build your child's play history."
          />
        ) : (
          completedHistory.map(({ activity, record }) => (
            <ActivityCard
              key={`${activity.id}-${record.lastTriedAt ?? 'done'}`}
              activity={activity}
              isTried
              isFavorite={record.isFavorite}
              completedAt={record.lastTriedAt}
              onPress={() =>
                navigation.navigate('ActivityDetail', {
                  activityId: activity.id,
                })
              }
              onToggleFavorite={() => toggleActivityFavorite(activity.id)}
            />
          ))
        )
      ) : (
        <>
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
                      ? theme.colors.secondary
                      : theme.colors.surface,
                  borderColor:
                    selectedBand === 'all'
                      ? theme.colors.secondary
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
                        ? theme.colors.secondary
                        : theme.colors.surface,
                      borderColor: active
                        ? theme.colors.secondary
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

          <DomainFilterBar
            selected={selectedDomain}
            onSelect={setSelectedDomain}
          />

          {filteredActivities.length === 0 ? (
            <EmptyState
              icon="color-palette-outline"
              title="No matching activities"
              description="Adjust your age band, development category, or favorites tab to browse more activities."
              actionLabel="Reset Filters"
              onAction={() => {
                setLibraryTab('all');
                setSelectedBand('all');
                setSelectedDomain('all');
              }}
            />
          ) : (
            filteredActivities.map((activity) => {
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
                  completedAt={rec?.lastTriedAt}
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
        </>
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
  bandRow: { gap: 8, paddingVertical: 2 },
  bandChip: { paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1 },
});
