import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { ShadowLevel, useTheme } from '../../theme';

export type PlayCardVariant =
  | 'surface'
  | 'cream'
  | 'lavender'
  | 'mint'
  | 'peach'
  | 'sky'
  | 'outlined';

interface PlayCardProps {
  children: React.ReactNode;
  variant?: PlayCardVariant;
  shadow?: ShadowLevel;
  padding?: number;
  onPress?: () => void;
  style?: ViewStyle;
}

export function PlayCard({
  children,
  variant = 'surface',
  shadow = 'sm',
  padding = 16,
  onPress,
  style,
}: PlayCardProps) {
  const theme = useTheme();

  const surfaceMap: Record<PlayCardVariant, { bg: string; border: string }> = {
    surface: { bg: theme.colors.surface, border: theme.colors.border },
    cream: { bg: theme.colors.cream, border: theme.colors.border },
    lavender: { bg: theme.colors.lavenderSoft, border: 'transparent' },
    mint: { bg: theme.colors.mintSoft, border: 'transparent' },
    peach: { bg: theme.colors.peachSoft, border: 'transparent' },
    sky: { bg: theme.colors.skyBlueSoft, border: 'transparent' },
    outlined: { bg: 'transparent', border: theme.colors.border },
  };

  const colors = surfaceMap[variant];
  const cardStyle: ViewStyle[] = [
    styles.card,
    {
      backgroundColor: colors.bg,
      borderColor: colors.border,
      borderWidth: variant === 'outlined' ? 1.5 : 1,
      borderRadius: theme.radius.lg,
      padding,
    },
    variant === 'outlined' ? {} : theme.shadows[shadow],
    style ?? {},
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          ...cardStyle,
          { opacity: pressed ? 0.92 : 1 },
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
  },
});
