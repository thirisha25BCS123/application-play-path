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
    setThemeMode,
    setReducedMotion,
    triggerCelebration,
    resetOnboarding,
    resetAllData,
  } = usePlayPath();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSyncCheck = async () => {
    const res = await syncStateWithBackend(state);
    setSyncMessage(res.message);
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
        <PlayText variant="subheading">Backend Sync (FastAPI + Supabase)</PlayText>
        <PlayText variant="caption" tone="muted">
          PlayPath works offline-first using local storage. Configure EXPO_PUBLIC_API_BASE_URL and Supabase keys in .env to enable cloud sync.
        </PlayText>
        <PlayButton
          label="Test Backend Sync"
          onPress={handleSyncCheck}
          variant="primary"
          size="md"
          fullWidth
        />
        {syncMessage ? (
          <PlayText variant="caption">{syncMessage}</PlayText>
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
