import React, { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState } from '../components/EmptyState';
import {
  PlayButton,
  PlayCard,
  PlayInput,
  PlayText,
} from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import { formatMilestoneTimestamp } from '../services/milestoneService';
import {
  buildChildTimeline,
  DateFilterPreset,
  TimelineItem,
} from '../services/timelineService';
import { useTheme } from '../theme';
import { ParentObservation, TimelineEventType } from '../types/models';
import { RootStackParamList } from '../navigation/types';

const DATE_FILTERS: Array<{ id: DateFilterPreset; label: string }> = [
  { id: 'all', label: 'All Time' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: '90d', label: '90 Days' },
];

const TYPE_FILTERS: Array<{ id: TimelineEventType | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'milestone', label: 'Milestones' },
  { id: 'observation', label: 'Observations' },
  { id: 'activity', label: 'Activities' },
  { id: 'development_update', label: 'Updates' },
];

const TYPE_ICON: Record<TimelineEventType, keyof typeof Ionicons.glyphMap> = {
  milestone: 'flower-outline',
  observation: 'eye-outline',
  activity: 'color-palette-outline',
  development_update: 'sparkles-outline',
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function TimelineScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    activeChild,
    state,
    addObservation,
    updateObservation,
    deleteObservation,
  } = usePlayPath();

  const [dateFilter, setDateFilter] = useState<DateFilterPreset>('all');
  const [typeFilter, setTypeFilter] = useState<TimelineEventType | 'all'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const [showComposer, setShowComposer] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [obsTitle, setObsTitle] = useState('');
  const [obsDate, setObsDate] = useState(todayIsoDate());
  const [obsNote, setObsNote] = useState('');
  const [obsPhotoUri, setObsPhotoUri] = useState<string | undefined>(undefined);
  const [obsType, setObsType] = useState<'observation' | 'development_update'>(
    'observation'
  );
  const [obsError, setObsError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const timelineItems = useMemo(
    () =>
      buildChildTimeline({
        child: activeChild,
        milestoneRecords: state.milestoneRecords,
        activityRecords: state.activityRecords,
        observations: state.observations,
        dateFilter,
        typeFilter,
        sortOrder,
      }),
    [
      activeChild,
      state.milestoneRecords,
      state.activityRecords,
      state.observations,
      dateFilter,
      typeFilter,
      sortOrder,
    ]
  );

  const resetComposer = () => {
    setEditingId(null);
    setObsTitle('');
    setObsDate(todayIsoDate());
    setObsNote('');
    setObsPhotoUri(undefined);
    setObsType('observation');
    setObsError(null);
    setShowComposer(false);
  };

  const startEdit = (obs: ParentObservation) => {
    setEditingId(obs.id);
    setObsTitle(obs.title);
    setObsDate(obs.observedDate || obs.createdAt.slice(0, 10));
    setObsNote(obs.note);
    setObsPhotoUri(obs.photoUri);
    setObsType(obs.type);
    setObsError(null);
    setShowComposer(true);
  };

  const handlePickPhoto = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setObsError('Media library permission is needed to attach a photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.75,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setObsPhotoUri(result.assets[0].uri);
      setObsError(null);
    }
  };

  const handleSaveObservation = () => {
    if (!obsTitle.trim()) {
      setObsError('Please enter a short title for this observation.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(obsDate.trim())) {
      setObsError('Please use date format YYYY-MM-DD.');
      return;
    }

    setObsError(null);
    if (editingId) {
      updateObservation(editingId, {
        title: obsTitle,
        note: obsNote,
        type: obsType,
        observedDate: obsDate,
        photoUri: obsPhotoUri,
      });
    } else {
      addObservation(obsTitle, obsNote, obsType, obsDate, obsPhotoUri);
    }
    resetComposer();
  };

  const handleItemPress = (item: TimelineItem) => {
    if (item.activityId) {
      navigation.navigate('ActivityDetail', { activityId: item.activityId });
    } else if (item.domain) {
      navigation.navigate('CategoryExplorer', { domain: item.domain });
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={styles.flex}>
          <PlayText variant="title">Timeline</PlayText>
          <PlayText variant="caption" tone="muted">
            {activeChild
              ? `${activeChild.name}’s chronological observations & milestones`
              : 'Select or add a child profile to view timeline'}
          </PlayText>
        </View>
        {activeChild ? (
          <PlayButton
            label={showComposer ? 'Close' : 'Add Note'}
            leftIcon={showComposer ? 'close' : 'add'}
            variant="soft"
            size="sm"
            onPress={() => {
              if (showComposer) resetComposer();
              else setShowComposer(true);
            }}
          />
        ) : null}
      </View>

      {!activeChild ? (
        <EmptyState
          icon="time-outline"
          title="No active child profile"
          description="Add a child profile to record observations, photos, milestones, and activities on their timeline."
          actionLabel="Add Child Profile"
          onAction={() => navigation.navigate('Profiles')}
        />
      ) : (
        <>
          {showComposer ? (
            <PlayCard variant="cream" shadow="sm" padding={16}>
              <PlayText variant="subheading">
                {editingId ? 'Edit Observation' : 'Record Observation or Update'}
              </PlayText>
              <View style={styles.chipRow}>
                {(
                  [
                    { id: 'observation', label: 'Observation' },
                    { id: 'development_update', label: 'Development Update' },
                  ] as const
                ).map((opt) => {
                  const active = obsType === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => setObsType(opt.id)}
                      style={[
                        styles.chip,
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
                        variant="caption"
                        color={active ? '#FFFFFF' : theme.colors.text}
                      >
                        {opt.label}
                      </PlayText>
                    </Pressable>
                  );
                })}
              </View>

              <PlayInput
                label="Title"
                placeholder="e.g., Said 'mama' clearly at breakfast"
                leftIcon="create-outline"
                value={obsTitle}
                onChangeText={setObsTitle}
              />

              <PlayInput
                label="Date (YYYY-MM-DD)"
                placeholder="2026-12-28"
                leftIcon="calendar-outline"
                value={obsDate}
                onChangeText={setObsDate}
              />

              <PlayInput
                label="Notes"
                placeholder="Add context, behaviors, or pediatrician notes"
                multiline
                numberOfLines={3}
                value={obsNote}
                onChangeText={setObsNote}
              />

              <View style={styles.photoControls}>
                <PlayButton
                  label={obsPhotoUri ? 'Change Photo' : 'Attach Photo (Optional)'}
                  leftIcon="image-outline"
                  variant="outline"
                  size="sm"
                  onPress={() => void handlePickPhoto()}
                />
                {obsPhotoUri ? (
                  <PlayButton
                    label="Remove Photo"
                    variant="ghost"
                    size="sm"
                    onPress={() => setObsPhotoUri(undefined)}
                  />
                ) : null}
              </View>

              {obsPhotoUri ? (
                <Image
                  source={{ uri: obsPhotoUri }}
                  style={[
                    styles.previewImage,
                    { borderRadius: theme.radius.md },
                  ]}
                />
              ) : null}

              {obsError ? (
                <PlayText variant="caption" tone="danger">
                  {obsError}
                </PlayText>
              ) : null}

              <PlayButton
                label={editingId ? 'Save Changes' : 'Save Observation'}
                variant="gradient"
                gradient="hero"
                onPress={handleSaveObservation}
                fullWidth
              />
            </PlayCard>
          ) : null}

          <View style={styles.filtersWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {DATE_FILTERS.map((df) => {
                const active = dateFilter === df.id;
                return (
                  <Pressable
                    key={df.id}
                    onPress={() => setDateFilter(df.id)}
                    style={[
                      styles.chip,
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
                      {df.label}
                    </PlayText>
                  </Pressable>
                );
              })}

              <Pressable
                onPress={() =>
                  setSortOrder((prev) =>
                    prev === 'newest' ? 'oldest' : 'newest'
                  )
                }
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.colors.surfaceAlt,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <PlayText variant="label" tone="primary">
                  {sortOrder === 'newest' ? 'Newest ↓' : 'Oldest ↑'}
                </PlayText>
              </Pressable>
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {TYPE_FILTERS.map((tf) => {
                const active = typeFilter === tf.id;
                return (
                  <Pressable
                    key={tf.id}
                    onPress={() => setTypeFilter(tf.id)}
                    style={[
                      styles.chip,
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
                      variant="caption"
                      color={active ? '#FFFFFF' : theme.colors.textMuted}
                    >
                      {tf.label}
                    </PlayText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {timelineItems.length === 0 ? (
            <EmptyState
              icon="calendar-outline"
              title="No entries in this date range"
              description="Try switching to All Time or record an observation, milestone, or activity."
            />
          ) : (
            <View style={styles.timelineList}>
              {timelineItems.map((item, index) => {
                const isLast = index === timelineItems.length - 1;
                const obs = item.observation;
                return (
                  <View key={item.id} style={styles.timelineRow}>
                    <View style={styles.rail}>
                      <View
                        style={[
                          styles.node,
                          { backgroundColor: item.accentColor },
                        ]}
                      >
                        <Ionicons
                          name={TYPE_ICON[item.type]}
                          size={14}
                          color="#FFFFFF"
                        />
                      </View>
                      {!isLast ? (
                        <View
                          style={[
                            styles.line,
                            { backgroundColor: theme.colors.border },
                          ]}
                        />
                      ) : null}
                    </View>

                    <View style={styles.cardWrap}>
                      <PlayCard
                        variant="surface"
                        shadow="sm"
                        padding={14}
                        onPress={
                          item.activityId || item.domain
                            ? () => handleItemPress(item)
                            : undefined
                        }
                      >
                        <View style={styles.itemTop}>
                          <PlayText variant="overline" color={item.accentColor}>
                            {item.type.replace('_', ' ')}
                          </PlayText>
                          <PlayText variant="caption" tone="subtle">
                            {obs?.observedDate
                              ? obs.observedDate
                              : formatMilestoneTimestamp(item.timestamp)}
                          </PlayText>
                        </View>
                        <PlayText variant="subheading">{item.title}</PlayText>
                        <PlayText variant="body" tone="muted">
                          {item.subtitle}
                        </PlayText>

                        {obs?.photoUri ? (
                          <Image
                            source={{ uri: obs.photoUri }}
                            style={[
                              styles.cardPhoto,
                              { borderRadius: theme.radius.md },
                            ]}
                          />
                        ) : null}

                        {obs ? (
                          <View style={styles.obsActions}>
                            <Pressable
                              onPress={() => startEdit(obs)}
                              style={styles.obsBtn}
                            >
                              <Ionicons
                                name="create-outline"
                                size={14}
                                color={theme.colors.primary}
                              />
                              <PlayText variant="caption" tone="primary">
                                Edit
                              </PlayText>
                            </Pressable>

                            {confirmDeleteId === obs.id ? (
                              <View style={styles.confirmRow}>
                                <Pressable
                                  onPress={() => {
                                    setConfirmDeleteId(null);
                                    if (editingId === obs.id) resetComposer();
                                    deleteObservation(obs.id);
                                  }}
                                  style={styles.obsBtn}
                                >
                                  <PlayText variant="caption" tone="danger">
                                    Confirm Delete
                                  </PlayText>
                                </Pressable>
                                <Pressable
                                  onPress={() => setConfirmDeleteId(null)}
                                  style={styles.obsBtn}
                                >
                                  <PlayText variant="caption" tone="muted">
                                    Cancel
                                  </PlayText>
                                </Pressable>
                              </View>
                            ) : (
                              <Pressable
                                onPress={() => setConfirmDeleteId(obs.id)}
                                style={styles.obsBtn}
                              >
                                <Ionicons
                                  name="trash-outline"
                                  size={14}
                                  color={theme.colors.danger}
                                />
                                <PlayText variant="caption" tone="danger">
                                  Delete
                                </PlayText>
                              </Pressable>
                            )}
                          </View>
                        ) : null}
                      </PlayCard>
                    </View>
                  </View>
                );
              })}
            </View>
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
  photoControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  previewImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  filtersWrap: {
    gap: 8,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
  },
  timelineList: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  rail: {
    alignItems: 'center',
    width: 28,
  },
  node: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  line: {
    flex: 1,
    width: 2,
    marginVertical: 4,
  },
  cardWrap: {
    flex: 1,
    paddingBottom: 12,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardPhoto: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
    marginTop: 4,
  },
  obsActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 4,
  },
  obsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
