import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import { PlayButton, PlayCard, PlayText } from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import { syncStateWithBackend } from '../services/backend/syncService';
import { RootStackParamList } from '../navigation/types';

const THEME_MODES: Array<'system' | 'light' | 'dark'> = ['system', 'light', 'dark'];
const MOTION_MODES: Array<'system' | 'on' | 'off'> = ['system', 'on', 'off'];

export function SettingsScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    state,
    isOnline,
    isSqliteActive,
    pendingSyncCount,
    lastSyncMessage,
    syncNow,
    setThemeMode,
    setReducedMotion,
    triggerCelebration,
    resetOnboarding,
    resetAllData,
  } = usePlayPath();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSyncCheck = async () => {
    await syncNow();
    setSyncMessage(null);
  };

  const handleReplayOnboarding = () => {
    resetOnboarding();
    navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
  };

  return (
    <ScreenContainer>
      <PlayCard variant="surface" shadow="sm">
        <PlayText variant="subheading">Account & Onboarding</PlayText>
        <PlayText variant="caption" tone="muted">
          {state.userEmail
            ? `Signed in as ${state.userEmail}`
            : 'Using offline guest mode'}
        </PlayText>
        <View style={styles.row}>
          <PlayButton
            label={state.userEmail ? 'Switch Account' : 'Log In / Register'}
            onPress={() => navigation.navigate('Login')}
            variant="soft"
            size="sm"
            style={styles.flexBtn}
          />
          <PlayButton
            label="Replay Intro"
            onPress={handleReplayOnboarding}
            variant="outline"
            size="sm"
            style={styles.flexBtn}
          />
        </View>
      </PlayCard>

      <PlayCard variant="surface" shadow="sm">
        <PlayText variant="subheading">Reminders, Privacy & Caregivers</PlayText>
        <PlayText variant="caption" tone="muted">
          {state.reminders.length} reminder(s) • {state.caregivers.length} caregiver(s) •{' '}
          {state.privacySettings.maskChildDobInReports ? 'DOB masked' : 'Standard privacy'}
        </PlayText>
        <PlayButton
          label="Manage Reminders & Privacy"
          leftIcon="shield-checkmark-outline"
          variant="soft"
          size="md"
          onPress={() => navigation.navigate('PrivacyReminders')}
          fullWidth
        />
      </PlayCard>

      <PlayCard variant="surface" shadow="sm">
        <PlayText variant="subheading">Appearance</PlayText>
        <View style={styles.row}>
          {THEME_MODES.map((mode) => {
            const active = state.themeMode === mode;
            return (
              <Pressable
                key={mode}
                onPress={() => setThemeMode(mode)}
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
                  variant="label"
                  color={active ? theme.colors.onPrimary : theme.colors.text}
                >
                  {mode.toUpperCase()}
                </PlayText>
              </Pressable>
            );
          })}
        </View>
      </PlayCard>

      <PlayCard variant="surface" shadow="sm">
        <PlayText variant="subheading">Motion & Celebrations</PlayText>
        <PlayText variant="caption" tone="muted">
          Reduced motion disables confetti and bounce animations while keeping congratulatory messages and star awards.
        </PlayText>
        <View style={styles.row}>
          {MOTION_MODES.map((mode) => {
            const active = state.reducedMotion === mode;
            return (
              <Pressable
                key={mode}
                onPress={() => setReducedMotion(mode)}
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
                  variant="label"
                  color={active ? theme.colors.onPrimary : theme.colors.text}
                >
                  {mode === 'system'
                    ? 'SYSTEM'
                    : mode === 'on'
                    ? 'REDUCED'
                    : 'FULL MOTION'}
                </PlayText>
              </Pressable>
            );
          })}
        </View>
        <PlayButton
          label="Preview Celebration"
          leftIcon="sparkles-outline"
          variant="soft"
          size="sm"
          onPress={() =>
            triggerCelebration({
              kind: 'badge',
              title: 'Amazing Progress!',
              message:
                'Every playful moment helps your little one grow with confidence.',
              starsEarned: 15,
              unlockedBadges: ['First Bloom'],
            })
          }
        />
      </PlayCard>

      <PlayCard variant="surface" shadow="sm">
        <PlayText variant="subheading">Offline Storage & Sync</PlayText>
        <PlayText variant="caption" tone="muted">
          Storage: {isSqliteActive ? 'SQLite + AsyncStorage (Native)' : 'AsyncStorage (Web fallback)'}
          {' • '}Network: {isOnline ? 'Online' : 'Offline'}
          {' • '}Queued changes: {pendingSyncCount}
        </PlayText>
        <PlayText variant="caption" tone="muted">
          Changes save locally first and automatically sync with FastAPI + Supabase when connectivity returns.
        </PlayText>
        <PlayButton
          label="Sync Now"
          onPress={() => void handleSyncCheck()}
          variant="primary"
          size="md"
          fullWidth
        />
        {lastSyncMessage || syncMessage ? (
          <PlayText variant="caption">{lastSyncMessage ?? syncMessage}</PlayText>
        ) : null}
      </PlayCard>

      <PlayCard variant="surface" shadow="sm">
        <PlayText variant="subheading">Local Data</PlayText>
        <PlayButton
          label="Reset All Local Data"
          onPress={() => void resetAllData()}
          variant="soft"
          size="md"
          fullWidth
        />
      </PlayCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 14, paddingVertical: 8 },
  flexBtn: { flex: 1 },
});
