import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { AppTheme, darkTheme, lightTheme } from './theme';

interface ThemeContextValue {
  theme: AppTheme;
  mode: 'system' | 'light' | 'dark';
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: lightTheme,
  mode: 'system',
});

export function ThemeProvider({
  mode = 'system',
  children,
}: {
  mode?: 'system' | 'light' | 'dark';
  children: React.ReactNode;
}) {
  const systemScheme = useColorScheme();
  const value = useMemo<ThemeContextValue>(() => {
    const resolvedDark =
      mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
    return {
      mode,
      theme: resolvedDark ? darkTheme : lightTheme,
    };
  }, [mode, systemScheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): AppTheme {
  return useContext(ThemeContext).theme;
}
