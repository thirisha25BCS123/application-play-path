import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  calculateAgeInMonths,
  formatAgeLabel,
  getAgeBandForMonths,
} from '../../data/ageBands';
import { ChildProfile } from '../../types/models';
import { useTheme } from '../../theme';
import { PlayCard, PlayText } from '../ui';

interface ChildProfileCardProps {
  child: ChildProfile;
  isActive: boolean;
  achievedCount: number;
  onSelect: () => void;
  onOpenDashboard: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ChildProfileCard({
  child,
  isActive,
  achievedCount,
  onSelect,
  onOpenDashboard,
  onEdit,
  onDelete,
}: ChildProfileCardProps) {
  const theme = useTheme();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const months = calculateAgeInMonths(child.dateOfBirth);
  const ageBand = getAgeBandForMonths(months);
  const ageLabel = formatAgeLabel(child.dateOfBirth);

  return (
    <PlayCard
      variant={isActive ? 'lavender' : 'surface'}
      shadow={isActive ? 'md' : 'sm'}
      padding={16}
      onPress={onSelect}
      style={{
        borderColor: isActive ? theme.colors.primary : theme.colors.border,
        borderWidth: isActive ? 2 : 1,
      }}
    >
      <View style={styles.topRow}>
        <View style={[styles.avatar, { backgroundColor: child.avatarColor }]}>
          {child.avatarIcon ? (
            <Ionicons
              name={child.avatarIcon as keyof typeof Ionicons.glyphMap}
              size={26}
              color="#FFFFFF"
            />
          ) : (
            <PlayText variant="title" color="#FFFFFF">
              {child.name.slice(0, 1).toUpperCase()}
            </PlayText>
          )}
        </View>

        <View style={styles.info}>
          <View style={styles.nameRow}>
            <PlayText variant="heading" numberOfLines={1} style={styles.name}>
              {child.name}
            </PlayText>
            {isActive ? (
              <View
                style={[
                  styles.activePill,
                  {
                    backgroundColor: theme.colors.primary,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <PlayText variant="overline" color="#FFFFFF">
                  Active
                </PlayText>
              </View>
            ) : null}
          </View>

          <PlayText variant="bodyStrong" tone="primary">
            {ageLabel} • Stage {ageBand.label}
          </PlayText>

          <PlayText variant="caption" tone="muted">
            Born {child.dateOfBirth} • {achievedCount} milestone
            {achievedCount === 1 ? '' : 's'} achieved
          </PlayText>
        </View>
      </View>

      <View style={styles.actionsRow}>
        {!isActive ? (
          <Pressable
            onPress={onSelect}
            style={[
              styles.actionBtn,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={15}
              color={theme.colors.primary}
            />
            <PlayText variant="label" tone="primary">
              Select
            </PlayText>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onOpenDashboard}
          style={[
            styles.actionBtn,
            {
              backgroundColor: theme.colors.primarySoft,
              borderColor: theme.colors.primary,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Ionicons
            name="flower-outline"
            size={15}
            color={theme.colors.primary}
          />
          <PlayText variant="label" tone="primary">
            Dashboard
          </PlayText>
        </Pressable>

        <Pressable
          onPress={onEdit}
          style={[
            styles.actionBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Ionicons name="create-outline" size={15} color={theme.colors.text} />
          <PlayText variant="label">Edit</PlayText>
        </Pressable>

        {confirmDelete ? (
          <View style={styles.confirmRow}>
            <Pressable
              onPress={() => {
                setConfirmDelete(false);
                onDelete();
              }}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: theme.colors.danger,
                  borderColor: theme.colors.danger,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <PlayText variant="label" color="#FFFFFF">
                Confirm Remove
              </PlayText>
            </Pressable>
            <Pressable
              onPress={() => setConfirmDelete(false)}
              style={[
                styles.actionBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <PlayText variant="label" tone="muted">
                Cancel
              </PlayText>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => setConfirmDelete(true)}
            style={[
              styles.actionBtn,
              {
                backgroundColor: theme.colors.dangerSoft,
                borderColor: 'transparent',
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Ionicons name="trash-outline" size={15} color={theme.colors.danger} />
            <PlayText variant="label" tone="danger">
              Delete
            </PlayText>
          </Pressable>
        )}
      </View>
    </PlayCard>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    flexShrink: 1,
  },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
});
