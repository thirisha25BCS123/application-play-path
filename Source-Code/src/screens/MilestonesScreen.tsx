import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { DomainFilterBar } from '../components/DomainFilterBar';
import { MilestoneCard } from '../components/MilestoneCard';
import { EmptyState } from '../components/EmptyState';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import { AGE_BANDS } from '../data/ageBands';
import { AgeBandId, DevelopmentDomain } from '../types/models';
import {
  getMilestones,
  getMilestoneRecord,
  getMilestoneStatus,
} from '../services/milestoneService';

export function MilestonesScreen() {
  const theme = useTheme();
  const { activeChild, state, setMilestoneStatus } = usePlayPath();
  const [selectedBand, setSelectedBand] = useState<AgeBandId | 'all'>('all');
  const [selectedDomain, setSelectedDomain] = useState<DevelopmentDomain | 'all'>('all');

  const milestones = useMemo(
    () => getMilestones({ ageBand: selectedBand, domain: selectedDomain }),
    [selectedBand, selectedDomain]
  );

  return (
    <ScreenContainer>
      <Text style={[theme.typography.title, { color: theme.colors.text }]}>
        Milestones
      </Text>
      <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
        Select Achieved, Emerging, or Not Yet Observed to update progress and history
      </Text>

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
                selectedBand === 'all' ? theme.colors.primary : theme.colors.surface,
              borderColor:
                selectedBand === 'all' ? theme.colors.primary : theme.colors.border,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text
            style={[
              theme.typography.label,
              { color: selectedBand === 'all' ? '#FFFFFF' : theme.colors.text },
            ]}
          >
            All Ages
          </Text>
        </Pressable>
        {AGE_BANDS.map((band) => {
          const active = selectedBand === band.id;
          return (
            <Pressable
              key={band.id}
              onPress={() => setSelectedBand(band.id)}
              style={[
                styles.bandChip,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.label,
                  { color: active ? '#FFFFFF' : theme.colors.text },
                ]}
              >
                {band.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <DomainFilterBar selected={selectedDomain} onSelect={setSelectedDomain} />

      {!activeChild ? (
        <View style={styles.notice}>
          <Text style={[theme.typography.caption, { color: theme.colors.warning }]}>
            Add a child profile on the Home tab to save milestone progress.
          </Text>
        </View>
      ) : null}

      {milestones.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No milestones for this filter"
          description="Try choosing All Ages or another developmental domain."
        />
      ) : (
        milestones.map((milestone) => {
          const status = getMilestoneStatus(
            state.milestoneRecords,
            activeChild?.id ?? null,
            milestone.id
          );
          const record = getMilestoneRecord(
            state.milestoneRecords,
            activeChild?.id ?? null,
            milestone.id
          );
          return (
            <MilestoneCard
              key={milestone.id}
              milestone={milestone}
              status={status}
              record={record}
              onSelectStatus={(nextStatus) => {
                if (!activeChild) return;
                setMilestoneStatus(milestone.id, nextStatus);
              }}
            />
          );
        })
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  bandRow: { gap: 8, paddingVertical: 2 },
  bandChip: { paddingHorizontal: 12, paddingVertical: 7, borderWidth: 1 },
  notice: { paddingVertical: 4 },
});
