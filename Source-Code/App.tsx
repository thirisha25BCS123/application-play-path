import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { PlayPathProvider, usePlayPath } from './src/context/PlayPathContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { RootNavigator } from './src/navigation/RootNavigator';

function AppShell() {
  const { state } = usePlayPath();
  return (
    <ThemeProvider mode={state.themeMode}>
      <ThemedStatusBar />
      <RootNavigator />
    </ThemeProvider>
  );
}

function ThemedStatusBar() {
  const theme = useTheme();
  return <StatusBar style={theme.isDark ? 'light' : 'dark'} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PlayPathProvider>
        <AppShell />
      </PlayPathProvider>
    </SafeAreaProvider>
  );
}
