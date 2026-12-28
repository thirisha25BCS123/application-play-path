import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import {
  PlayButton,
  PlayCard,
  PlayIcon,
  PlayInput,
  PlayText,
} from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import {
  computeLocalPinDigest,
  ROLE_PERMISSION_PRESETS,
} from '../services/privacyService';
import { useTheme } from '../theme';
import {
  CaregiverRole,
  ReminderFrequency,
  ReminderKind,
} from '../types/models';

const FREQUENCIES: ReminderFrequency[] = ['once', 'daily', 'weekly'];
const ROLES: CaregiverRole[] = ['viewer', 'contributor', 'guardian'];

export function PrivacyRemindersScreen() {
  const theme = useTheme();
  const {
    activeChild,
    state,
    addReminder,
    toggleReminder,
    deleteReminder,
    addCaregiver,
    updateCaregiver,
    deleteCaregiver,
    updatePrivacySettings,
  } = usePlayPath();

  // Reminder form
  const [remKind, setRemKind] = useState<ReminderKind>('activity');
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState(new Date().toISOString().slice(0, 10));
  const [remTime, setRemTime] = useState('17:00');
  const [remFreq, setRemFreq] = useState<ReminderFrequency>('daily');
  const [remError, setRemError] = useState<string | null>(null);

  // Caregiver form
  const [cgName, setCgName] = useState('');
  const [cgEmail, setCgEmail] = useState('');
  const [cgRole, setCgRole] = useState<CaregiverRole>('viewer');
  const [cgError, setCgError] = useState<string | null>(null);

  // Parent PIN
  const [pinInput, setPinInput] = useState('');
  const [pinStatus, setPinStatus] = useState<string | null>(null);

  const childReminders = useMemo(() => {
    if (!activeChild) return [];
    return state.reminders.filter((r) => r.childId === activeChild.id);
  }, [state.reminders, activeChild]);

  const handleAddReminder = () => {
    if (!activeChild) {
      setRemError('Add or select a child profile first.');
      return;
    }
    if (!remTitle.trim()) {
      setRemError('Please enter a reminder title.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(remDate.trim())) {
      setRemError('Use date format YYYY-MM-DD.');
      return;
    }
    if (!/^\d{2}:\d{2}$/.test(remTime.trim())) {
      setRemError('Use time format HH:MM (24-hour).');
      return;
    }
    setRemError(null);
    addReminder(remKind, remTitle, remDate, remTime, remFreq, activeChild.id);
    setRemTitle('');
  };

  const handleAddCaregiver = () => {
    if (!cgName.trim()) {
      setCgError('Please enter caregiver name.');
      return;
    }
    if (!cgEmail.trim().includes('@')) {
      setCgError('Please enter a valid email address.');
      return;
    }
    setCgError(null);
    addCaregiver(cgName, cgEmail, cgRole);
    setCgName('');
    setCgEmail('');
  };

  const handleSetPin = () => {
    if (pinInput.trim().length < 4) {
      setPinStatus('PIN must be at least 4 digits.');
      return;
    }
    updatePrivacySettings({
      requirePinForSensitiveActions: true,
      parentPinDigest: computeLocalPinDigest(pinInput.trim()),
    });
    setPinInput('');
    setPinStatus('Parent PIN saved locally.');
  };

  const { privacySettings } = state;

  return (
    <ScreenContainer>
      <PlayText variant="title">Reminders, Privacy & Caregivers</PlayText>
      <PlayText variant="caption" tone="muted">
        Schedule activity & milestone reminders, protect children’s personal information, and manage caregiver permissions
      </PlayText>

      {/* 1. Activity & Milestone Reminders */}
      <PlayCard variant="surface" shadow="sm" padding={16}>
        <View style={styles.sectionHeader}>
          <PlayIcon name="notifications-outline" tone="lavender" size="sm" />
          <View style={styles.flex}>
            <PlayText variant="heading">Activity & Milestone Reminders</PlayText>
            <PlayText variant="caption" tone="muted">
              {activeChild
                ? `Scheduled for ${activeChild.name}`
                : 'Select a child profile to add reminders'}
            </PlayText>
          </View>
        </View>

        <View style={styles.chipRow}>
          {(
            [
              { id: 'activity', label: 'Activity Reminder' },
              { id: 'milestone', label: 'Milestone Reminder' },
            ] as const
          ).map((k) => {
            const active = remKind === k.id;
            return (
              <Pressable
                key={k.id}
                onPress={() => setRemKind(k.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.surfaceAlt,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <PlayText
                  variant="caption"
                  color={active ? '#FFFFFF' : theme.colors.text}
                >
                  {k.label}
                </PlayText>
              </Pressable>
            );
          })}
        </View>

        <PlayInput
          label="Reminder Title"
          placeholder={
            remKind === 'activity'
              ? 'e.g., Afternoon Tummy Time Play'
              : 'e.g., Check 12-month language milestones'
          }
          value={remTitle}
          onChangeText={setRemTitle}
        />

        <View style={styles.twoCol}>
          <PlayInput
            label="Date (YYYY-MM-DD)"
            value={remDate}
            onChangeText={setRemDate}
            containerStyle={styles.flex}
          />
          <PlayInput
            label="Time (HH:MM)"
            value={remTime}
            onChangeText={setRemTime}
            containerStyle={styles.flex}
          />
        </View>

        <View style={styles.chipRow}>
          {FREQUENCIES.map((freq) => {
            const active = remFreq === freq;
            return (
              <Pressable
                key={freq}
                onPress={() => setRemFreq(freq)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? theme.colors.secondary
                      : theme.colors.surfaceAlt,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <PlayText
                  variant="caption"
                  color={active ? '#FFFFFF' : theme.colors.text}
                >
                  {freq.toUpperCase()}
                </PlayText>
              </Pressable>
            );
          })}
        </View>

        {remError ? (
          <PlayText variant="caption" tone="danger">
            {remError}
          </PlayText>
        ) : null}

        <PlayButton
          label="Add Reminder"
          leftIcon="alarm-outline"
          variant="gradient"
          gradient="hero"
          onPress={handleAddReminder}
          fullWidth
        />

        {childReminders.map((rem) => (
          <View
            key={rem.id}
            style={[
              styles.itemRow,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <View style={styles.flex}>
              <PlayText variant="overline" tone="primary">
                {rem.kind} • {rem.frequency}
              </PlayText>
              <PlayText variant="subheading">{rem.title}</PlayText>
              <PlayText variant="caption" tone="muted">
                {rem.scheduledDate} at {rem.scheduledTime}
              </PlayText>
            </View>
            <Switch
              value={rem.enabled}
              onValueChange={() => toggleReminder(rem.id)}
              trackColor={{ true: theme.colors.primary }}
            />
            <Pressable onPress={() => deleteReminder(rem.id)} hitSlop={8}>
              <Ionicons
                name="trash-outline"
                size={18}
                color={theme.colors.danger}
              />
            </Pressable>
          </View>
        ))}
      </PlayCard>

      {/* 2. Parent Privacy Controls */}
      <PlayCard variant="cream" shadow="sm" padding={16}>
        <View style={styles.sectionHeader}>
          <PlayIcon name="shield-checkmark-outline" tone="mint" size="sm" />
          <View style={styles.flex}>
            <PlayText variant="heading">Parent Privacy Controls</PlayText>
            <PlayText variant="caption" tone="muted">
              Protect children’s personal information in reports & shared views
            </PlayText>
          </View>
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.flex}>
            <PlayText variant="subheading">Mask Birth Date in Reports</PlayText>
            <PlayText variant="caption" tone="muted">
              Hides exact day/month (shows YYYY-**-**) in exported & shared reports
            </PlayText>
          </View>
          <Switch
            value={privacySettings.maskChildDobInReports}
            onValueChange={(v) =>
              updatePrivacySettings({ maskChildDobInReports: v })
            }
            trackColor={{ true: theme.colors.primary }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.flex}>
            <PlayText variant="subheading">Hide Photos by Default</PlayText>
            <PlayText variant="caption" tone="muted">
              Requires explicit tap before revealing observation photos
            </PlayText>
          </View>
          <Switch
            value={privacySettings.hidePhotosByDefault}
            onValueChange={(v) =>
              updatePrivacySettings({ hidePhotosByDefault: v })
            }
            trackColor={{ true: theme.colors.primary }}
          />
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.flex}>
            <PlayText variant="subheading">Anonymous Usage Analytics</PlayText>
            <PlayText variant="caption" tone="muted">
              Off by default — keeps all usage strictly private on device
            </PlayText>
          </View>
          <Switch
            value={privacySettings.analyticsSharingEnabled}
            onValueChange={(v) =>
              updatePrivacySettings({ analyticsSharingEnabled: v })
            }
            trackColor={{ true: theme.colors.primary }}
          />
        </View>

        <PlayInput
          label="Parent Privacy PIN (4+ digits)"
          placeholder="Set or update local PIN"
          keyboardType="number-pad"
          secureTextEntry
          value={pinInput}
          onChangeText={setPinInput}
        />
        {pinStatus ? (
          <PlayText variant="caption" tone="success">
            {pinStatus}
          </PlayText>
        ) : null}
        <PlayButton
          label={
            privacySettings.parentPinDigest
              ? 'Update Parent PIN'
              : 'Enable Parent PIN Lock'
          }
          variant="soft"
          size="sm"
          onPress={handleSetPin}
        />
      </PlayCard>

      {/* 3. Caregiver Permissions */}
      <PlayCard variant="surface" shadow="sm" padding={16}>
        <View style={styles.sectionHeader}>
          <PlayIcon name="people-outline" tone="peach" size="sm" />
          <View style={styles.flex}>
            <PlayText variant="heading">Caregiver Permissions</PlayText>
            <PlayText variant="caption" tone="muted">
              Control what family members or caregivers can view and edit
            </PlayText>
          </View>
        </View>

        <PlayInput
          label="Caregiver Name"
          placeholder="e.g., Grandma Clara"
          value={cgName}
          onChangeText={setCgName}
        />
        <PlayInput
          label="Caregiver Email"
          placeholder="caregiver@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={cgEmail}
          onChangeText={setCgEmail}
        />

        <View style={styles.chipRow}>
          {ROLES.map((r) => {
            const active = cgRole === r;
            return (
              <Pressable
                key={r}
                onPress={() => setCgRole(r)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active
                      ? theme.colors.primary
                      : theme.colors.surfaceAlt,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <PlayText
                  variant="caption"
                  color={active ? '#FFFFFF' : theme.colors.text}
                >
                  {ROLE_PERMISSION_PRESETS[r].label}
                </PlayText>
              </Pressable>
            );
          })}
        </View>
        <PlayText variant="caption" tone="muted">
          {ROLE_PERMISSION_PRESETS[cgRole].description}
        </PlayText>

        {cgError ? (
          <PlayText variant="caption" tone="danger">
            {cgError}
          </PlayText>
        ) : null}

        <PlayButton
          label="Add Caregiver"
          leftIcon="person-add-outline"
          variant="secondary"
          onPress={handleAddCaregiver}
          fullWidth
        />

        {state.caregivers.map((cg) => (
          <View
            key={cg.id}
            style={[
              styles.caregiverCard,
              {
                backgroundColor: theme.colors.surfaceAlt,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <View style={styles.itemRow}>
              <View style={styles.flex}>
                <PlayText variant="subheading">
                  {cg.name} ({ROLE_PERMISSION_PRESETS[cg.role].label})
                </PlayText>
                <PlayText variant="caption" tone="muted">
                  {cg.email}
                </PlayText>
              </View>
              <Pressable onPress={() => deleteCaregiver(cg.id)} hitSlop={8}>
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={theme.colors.danger}
                />
              </Pressable>
            </View>

            <View style={styles.permRow}>
              <PlayText variant="caption">Can Edit Milestones</PlayText>
              <Switch
                value={cg.canEditMilestones}
                onValueChange={(v) =>
                  updateCaregiver(cg.id, { canEditMilestones: v })
                }
                trackColor={{ true: theme.colors.primary }}
              />
            </View>
            <View style={styles.permRow}>
              <PlayText variant="caption">Can View Child Photos</PlayText>
              <Switch
                value={cg.canViewPhotos}
                onValueChange={(v) =>
                  updateCaregiver(cg.id, { canViewPhotos: v })
                }
                trackColor={{ true: theme.colors.primary }}
              />
            </View>
          </View>
        ))}
      </PlayCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  caregiverCard: {
    padding: 12,
    gap: 6,
  },
  permRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
