import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GardenPlant, summarizeGarden } from '../../services/gardenService';
import {
  formatMilestoneTimestamp,
  MILESTONE_STATUS_META,
  MILESTONE_STATUS_ORDER,
} from '../../services/milestoneService';
import { MilestoneStatus } from '../../types/models';
import { useTheme } from '../../theme';
import { PlayCard, PlayIcon, PlayText } from '../ui';
import { GardenPlantTile } from './GardenPlantTile';

interface GardenBedProps {
  childName: string;
  plants: GardenPlant[];
  onUpdateStatus: (milestoneId: string, nextStatus: MilestoneStatus) => void;
  dbStatusMessage?: string | null;
  onRefreshDb?: () => void;
}

export function GardenBed({
  childName,
  plants,
  onUpdateStatus,
  dbStatusMessage,
  onRefreshDb,
}: GardenBedProps) {
  const theme = useTheme();
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null);
  const summary = summarizeGarden(plants);

  const selectedPlant =
    plants.find((p) => p.milestone.id === selectedPlantId) ?? null;

  const skyGradient = theme.gradients.skyGlow;
  const meadowGradient = theme.gradients.mintCalm;

  return (
    <View style={[styles.wrapper, { borderRadius: theme.radius.xl }, theme.shadows.md]}>
      <LinearGradient
        colors={skyGradient.colors}
        start={skyGradient.start}
        end={skyGradient.end}
        style={styles.sky}
      >
        <View style={styles.skyHeader}>
          <View style={styles.skyTitle}>
            <PlayIcon name="flower-outline" tone="peach" size="sm" />
            <View>
              <PlayText variant="heading">
                {childName}’s Milestone Garden
              </PlayText>
              <PlayText variant="caption" tone="muted">
                {summary.blooms} blooming • {summary.sprouts} growing • {summary.seeds} seeds
              </PlayText>
            </View>
          </View>
          <View style={[styles.sun, { backgroundColor: theme.palette.peach }]} />
        </View>

        {dbStatusMessage ? (
          <View style={styles.dbBar}>
            <Ionicons
              name="cloud-done-outline"
              size={14}
              color={theme.colors.primary}
            />
            <PlayText variant="caption" tone="muted" style={styles.dbText}>
              {dbStatusMessage}
            </PlayText>
            {onRefreshDb ? (
              <Pressable onPress={onRefreshDb} hitSlop={8}>
                <PlayText variant="label" tone="primary">
                  Sync
                </PlayText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </LinearGradient>

      <LinearGradient
        colors={meadowGradient.colors}
        start={meadowGradient.start}
        end={meadowGradient.end}
        style={styles.meadow}
      >
        <PlayText variant="caption" tone="muted" style={styles.hint}>
          Tap any plant or seed to water it and grow your milestone garden.
        </PlayText>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.plantRow}
        >
          {plants.map((plant) => (
            <GardenPlantTile
              key={plant.milestone.id}
              plant={plant}
              onPress={() => setSelectedPlantId(plant.milestone.id)}
            />
          ))}
        </ScrollView>
      </LinearGradient>

      <Modal
        visible={Boolean(selectedPlant)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedPlantId(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSelectedPlantId(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={styles.modalSheet}
          >
            {selectedPlant ? (
              <PlayCard variant="surface" shadow="lg" padding={20}>
                <View style={styles.modalHeader}>
                  <PlayText variant="overline" color={selectedPlant.petalColor}>
                    {selectedPlant.flowerName} • {selectedPlant.domainLabel} •{' '}
                    {selectedPlant.milestone.ageBand}
                  </PlayText>
                  <Pressable
                    onPress={() => setSelectedPlantId(null)}
                    hitSlop={8}
                  >
                    <Ionicons
                      name="close"
                      size={22}
                      color={theme.colors.textMuted}
                    />
                  </Pressable>
                </View>

                <PlayText variant="heading">
                  {selectedPlant.milestone.title}
                </PlayText>
                <PlayText variant="body" tone="muted">
                  {selectedPlant.milestone.description}
                </PlayText>

                <PlayCard variant="cream" shadow="none" padding={12}>
                  <PlayText variant="caption" tone="primary">
                    Parent Tip: {selectedPlant.milestone.tip}
                  </PlayText>
                </PlayCard>

                <PlayText variant="caption" tone="muted">
                  Current stage:{' '}
                  {selectedPlant.stage === 'bloom'
                    ? 'Full Bloom (Achieved)'
                    : selectedPlant.stage === 'sprout'
                    ? 'Growing Sprout (Emerging)'
                    : 'Planted Seed (Not Yet Observed)'}
                  {selectedPlant.record?.achievedDate
                    ? ` • Achieved on ${selectedPlant.record.achievedDate}`
                    : ''}
                </PlayText>

                <View style={styles.statusSelector}>
                  {MILESTONE_STATUS_ORDER.map((option) => {
                    const active = selectedPlant.status === option;
                    const color =
                      option === 'achieved'
                        ? theme.colors.success
                        : option === 'emerging'
                        ? theme.colors.warning
                        : theme.colors.textMuted;
                    return (
                      <Pressable
                        key={option}
                        onPress={() =>
                          onUpdateStatus(selectedPlant.milestone.id, option)
                        }
                        style={[
                          styles.statusOption,
                          {
                            backgroundColor: active
                              ? color
                              : theme.colors.surfaceAlt,
                            borderColor: active ? color : theme.colors.border,
                            borderRadius: theme.radius.pill,
                          },
                        ]}
                      >
                        <PlayText
                          variant="caption"
                          color={active ? '#FFFFFF' : theme.colors.text}
                          style={styles.statusOptionText}
                        >
                          {MILESTONE_STATUS_META[option].label}
                        </PlayText>
                      </Pressable>
                    );
                  })}
                </View>

                {selectedPlant.record?.history &&
                selectedPlant.record.history.length > 0 ? (
                  <View
                    style={[
                      styles.historyBox,
                      {
                        backgroundColor: theme.colors.surfaceAlt,
                        borderRadius: theme.radius.sm,
                      },
                    ]}
                  >
                    <PlayText variant="label" tone="muted">
                      Milestone History
                    </PlayText>
                    {selectedPlant.record.history.slice(0, 4).map((h, i) => (
                      <View key={`${h.timestamp}-${i}`} style={styles.historyRow}>
                        <PlayText variant="caption" style={styles.flexBtn}>
                          {MILESTONE_STATUS_META[h.status].label}
                        </PlayText>
                        <PlayText variant="caption" tone="muted">
                          {formatMilestoneTimestamp(h.timestamp)}
                        </PlayText>
                      </View>
                    ))}
                  </View>
                ) : null}
              </PlayCard>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
  },
  sky: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 8,
  },
  skyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  skyTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  sun: {
    width: 34,
    height: 34,
    borderRadius: 17,
    opacity: 0.9,
  },
  dbBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dbText: {
    flex: 1,
  },
  meadow: {
    paddingTop: 12,
    paddingBottom: 18,
    gap: 10,
  },
  hint: {
    paddingHorizontal: 16,
  },
  plantRow: {
    paddingHorizontal: 16,
    gap: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20, 18, 30, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 420,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  statusSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  statusOption: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  statusOptionText: {
    fontWeight: '600',
  },
  historyBox: {
    padding: 10,
    gap: 4,
    marginTop: 4,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  flexBtn: {
    flex: 1,
  },
});
