import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import { syncStateWithBackend } from '../services/backend/syncService';

const THEME_MODES: Array<'system' | 'light' | 'dark'> = ['system', 'light', 'dark'];

export function SettingsScreen() {
  const theme = useTheme();
  const { state, setThemeMode, resetAllData } = usePlayPath();
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const handleSyncCheck = async () => {
    const res = await syncStateWithBackend(state);
    setSyncMessage(res.message);
  };

  return (
    <ScreenContainer>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
          Appearance
        </Text>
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
                <Text
                  style={[
                    theme.typography.label,
                    { color: active ? '#FFFFFF' : theme.colors.text },
                  ]}
                >
                  {mode.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
          Backend Sync (FastAPI + Supabase)
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
          PlayPath works offline-first using local storage. Configure EXPO_PUBLIC_API_BASE_URL and Supabase keys in .env to enable cloud sync.
        </Text>
        <Pressable
          onPress={handleSyncCheck}
          style={[
            styles.btn,
            { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill },
          ]}
        >
          <Text style={[theme.typography.label, { color: '#FFFFFF' }]}>
            Test Backend Sync
          </Text>
        </Pressable>
        {syncMessage ? (
          <Text style={[theme.typography.caption, { color: theme.colors.text }]}>
            {syncMessage}
          </Text>
        ) : null}
      </View>

      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
          Local Data
        </Text>
        <Pressable
          onPress={() => void resetAllData()}
          style={[
            styles.btn,
            {
              backgroundColor: theme.colors.dangerSoft,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <Text style={[theme.typography.label, { color: theme.colors.danger }]}>
            Reset All Local Data
          </Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderWidth: 1, gap: 10 },
  row: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8 },
  btn: { paddingVertical: 12, alignItems: 'center' },
});
