import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState } from '../components/EmptyState';
import {
  PlayButton,
  PlayCard,
  PlayInput,
  PlayText,
  ResponsiveGrid,
} from '../components/ui';
import { ChildProfileCard } from '../components/profiles/ChildProfileCard';
import { usePlayPath } from '../context/PlayPathContext';
import {
  calculateAgeInMonths,
  formatAgeLabel,
  getAgeBandForMonths,
} from '../data/ageBands';
import { computeOverallProgress } from '../services/reportService';
import { useTheme } from '../theme';
import { ChildProfile } from '../types/models';
import { RootStackParamList } from '../navigation/types';

const AVATAR_COLORS = ['#6B57B8', '#2C8A6E', '#C96A3B', '#2B79B8', '#B85D82'];
const AVATAR_ICONS: Array<keyof typeof Ionicons.glyphMap> = [
  'happy-outline',
  'flower-outline',
  'star-outline',
  'paw-outline',
  'rocket-outline',
];

function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}

export function ProfilesScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { state, addChild, updateChild, selectChild, deleteChild } =
    usePlayPath();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('2024-06-15');
  const [color, setColor] = useState(AVATAR_COLORS[0]);
  const [icon, setIcon] = useState<keyof typeof Ionicons.glyphMap>(
    AVATAR_ICONS[0]
  );
  const [error, setError] = useState<string | null>(null);

  const liveAgePreview = useMemo(() => {
    const trimmed = dob.trim();
    if (!isValidIsoDate(trimmed)) return null;
    const months = calculateAgeInMonths(trimmed);
    const band = getAgeBandForMonths(months);
    return `${formatAgeLabel(trimmed)} • Stage ${band.label}`;
  }, [dob]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDob('2024-06-15');
    setColor(AVATAR_COLORS[0]);
    setIcon(AVATAR_ICONS[0]);
    setError(null);
  };

  const startEditing = (child: ChildProfile) => {
    setEditingId(child.id);
    setName(child.name);
    setDob(child.dateOfBirth);
    setColor(child.avatarColor);
    setIcon(
      (child.avatarIcon as keyof typeof Ionicons.glyphMap) ?? AVATAR_ICONS[0]
    );
    setError(null);
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    const trimmedDob = dob.trim();

    if (!trimmedName) {
      setError('Please enter your child’s name.');
      return;
    }
    if (!isValidIsoDate(trimmedDob)) {
      setError('Please use a valid date in YYYY-MM-DD format.');
      return;
    }

    setError(null);
    if (editingId) {
      updateChild(editingId, {
        name: trimmedName,
        dateOfBirth: trimmedDob,
        avatarColor: color,
        avatarIcon: icon,
      });
    } else {
      addChild(trimmedName, trimmedDob, color, icon);
    }
    resetForm();
  };

  return (
    <ScreenContainer>
      <PlayCard variant="surface" shadow="md" padding={18}>
        <View style={styles.formHeader}>
          <PlayText variant="heading">
            {editingId ? 'Edit Child Profile' : 'Add Child Profile'}
          </PlayText>
          {editingId ? (
            <Pressable onPress={resetForm}>
              <PlayText variant="label" tone="muted">
                Cancel Edit
              </PlayText>
            </Pressable>
          ) : null}
        </View>

        <PlayInput
          label="Child's Name"
          placeholder="e.g., Maya"
          leftIcon="person-outline"
          value={name}
          onChangeText={setName}
        />

        <PlayInput
          label="Birth Date (YYYY-MM-DD)"
          placeholder="2024-06-15"
          leftIcon="calendar-outline"
          helperText={
            liveAgePreview
              ? `Calculated age: ${liveAgePreview}`
              : 'Enter YYYY-MM-DD to calculate age automatically'
          }
          value={dob}
          onChangeText={setDob}
        />

        <View style={styles.pickerGroup}>
          <PlayText variant="label">Avatar Color</PlayText>
          <View style={styles.swatchRow}>
            {AVATAR_COLORS.map((c) => (
              <Pressable
                key={c}
                onPress={() => setColor(c)}
                style={[
                  styles.swatch,
                  {
                    backgroundColor: c,
                    borderWidth: color === c ? 3 : 0,
                    borderColor: theme.colors.text,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.pickerGroup}>
          <PlayText variant="label">Avatar Icon</PlayText>
          <View style={styles.swatchRow}>
            {AVATAR_ICONS.map((ic) => {
              const selected = icon === ic;
              return (
                <Pressable
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={[
                    styles.iconOption,
                    {
                      backgroundColor: selected
                        ? color
                        : theme.colors.surfaceAlt,
                      borderColor: selected ? color : theme.colors.border,
                      borderRadius: theme.radius.pill,
                    },
                  ]}
                >
                  <Ionicons
                    name={ic}
                    size={20}
                    color={selected ? '#FFFFFF' : theme.colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        {error ? (
          <PlayText variant="caption" tone="danger">
            {error}
          </PlayText>
        ) : null}

        <PlayButton
          label={editingId ? 'Save Changes' : 'Add Child Profile'}
          onPress={handleSave}
          variant="gradient"
          gradient="hero"
          size="lg"
          leftIcon={editingId ? 'checkmark-outline' : 'add-circle-outline'}
          fullWidth
        />
      </PlayCard>

      <View style={styles.listHeader}>
        <PlayText variant="heading">
          Children ({state.children.length})
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Tap a profile card to switch the active garden
        </PlayText>
      </View>

      {state.children.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No child profiles yet"
          description="Add one or more children above to track each child's milestones and garden separately."
        />
      ) : (
        <ResponsiveGrid maxColumns={2} gap={12}>
          {state.children.map((child) => {
            const overall = computeOverallProgress(
              child.id,
              state.milestoneRecords
            );
            return (
              <ChildProfileCard
                key={child.id}
                child={child}
                isActive={state.activeChildId === child.id}
                achievedCount={overall.achieved}
                onSelect={() => selectChild(child.id)}
                onOpenDashboard={() => {
                  selectChild(child.id);
                  navigation.navigate('ChildDashboard', { childId: child.id });
                }}
                onEdit={() => startEditing(child)}
                onDelete={() => {
                  if (editingId === child.id) resetForm();
                  deleteChild(child.id);
                }}
              />
            );
          })}
        </ResponsiveGrid>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pickerGroup: {
    gap: 6,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  iconOption: {
    width: 38,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listHeader: {
    gap: 2,
    marginTop: 4,
  },
});
