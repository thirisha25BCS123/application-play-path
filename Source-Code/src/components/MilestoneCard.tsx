import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DOMAIN_META } from '../data/ageBands';
import {
  formatMilestoneTimestamp,
  MILESTONE_STATUS_META,
  MILESTONE_STATUS_ORDER,
} from '../services/milestoneService';
import { Milestone, MilestoneRecord, MilestoneStatus } from '../types/models';
import { useTheme } from '../theme';
import { PlayCard, PlayText } from './ui';

interface MilestoneCardProps {
  milestone: Milestone;
  status: MilestoneStatus;
  record?: MilestoneRecord;
  onSelectStatus?: (status: MilestoneStatus) => void;
  onCycleStatus?: () => void;
}

export function MilestoneCard({
  milestone,
  status,
  record,
  onSelectStatus,
  onCycleStatus,
}: MilestoneCardProps) {
  const theme = useTheme();
  const domain = DOMAIN_META[milestone.domain];
  const [showHistory, setShowHistory] = useState(false);
  const history = record?.history ?? [];

  const getStatusColor = (s: MilestoneStatus) =>
    s === 'achieved'
      ? theme.colors.success
      : s === 'emerging'
      ? theme.colors.warning
      : theme.colors.textMuted;

  return (
    <PlayCard variant="surface" shadow="sm" padding={14}>
      <View style={styles.headerRow}>
        <PlayText variant="label" color={domain.color}>
          {domain.shortLabel.toUpperCase()} • {milestone.ageBand}
        </PlayText>
        {record?.updatedAt ? (
          <PlayText variant="caption" tone="subtle">
            {formatMilestoneTimestamp(record.updatedAt)}
          </PlayText>
        ) : null}
      </View>

      <PlayText variant="subheading">{milestone.title}</PlayText>
      <PlayText variant="body" tone="muted">
        {milestone.description}
      </PlayText>

      <View style={styles.selectorRow}>
        {MILESTONE_STATUS_ORDER.map((option) => {
          const active = status === option;
          const color = getStatusColor(option);
          return (
            <Pressable
              key={option}
              onPress={() => {
                if (onSelectStatus) onSelectStatus(option);
                else if (onCycleStatus) onCycleStatus();
              }}
              style={[
                styles.statusBtn,
                {
                  backgroundColor: active ? color : theme.colors.surfaceAlt,
                  borderColor: active ? color : theme.colors.border,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <PlayText
                variant="caption"
                color={active ? '#FFFFFF' : theme.colors.textMuted}
                style={styles.statusBtnText}
              >
                {MILESTONE_STATUS_META[option].label}
              </PlayText>
            </Pressable>
          );
        })}
      </View>

      <PlayText variant="caption" tone="primary">
        Tip: {milestone.tip}
      </PlayText>

      {milestone.isRedFlagItem ? (
        <View
          style={[
            styles.flagNote,
            {
              backgroundColor: theme.colors.dangerSoft,
              borderRadius: theme.radius.sm,
            },
          ]}
        >
          <PlayText variant="caption" tone="danger">
            Awareness check: consider discussing with your pediatrician if not yet observed.
          </PlayText>
        </View>
      ) : null}

      {history.length > 0 ? (
        <View style={styles.historyBlock}>
          <Pressable
            onPress={() => setShowHistory((prev) => !prev)}
            style={styles.historyToggle}
          >
            <Ionicons
              name={showHistory ? 'chevron-up' : 'time-outline'}
              size={14}
              color={theme.colors.primary}
            />
            <PlayText variant="caption" tone="primary">
              {showHistory
                ? 'Hide history'
                : `History (${history.length} update${history.length === 1 ? '' : 's'})`}
            </PlayText>
          </Pressable>

          {showHistory ? (
            <View
              style={[
                styles.historyList,
                {
                  backgroundColor: theme.colors.surfaceAlt,
                  borderRadius: theme.radius.sm,
                },
              ]}
            >
              {history.slice(0, 6).map((entry, idx) => (
                <View key={`${entry.timestamp}-${idx}`} style={styles.historyRow}>
                  <View
                    style={[
                      styles.historyDot,
                      { backgroundColor: getStatusColor(entry.status) },
                    ]}
                  />
                  <PlayText variant="caption" style={styles.flex}>
                    {MILESTONE_STATUS_META[entry.status].label}
                  </PlayText>
                  <PlayText variant="caption" tone="muted">
                    {formatMilestoneTimestamp(entry.timestamp)}
                  </PlayText>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}
    </PlayCard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  selectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 2,
  },
  statusBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  statusBtnText: {
    fontWeight: '600',
  },
  flagNote: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 2,
  },
  historyBlock: {
    marginTop: 2,
    gap: 6,
  },
  historyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  historyList: {
    padding: 10,
    gap: 6,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
