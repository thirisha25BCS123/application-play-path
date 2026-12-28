import React from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GradientName, useTheme } from '../../theme';

interface GradientBannerProps {
  gradient?: GradientName;
  padding?: number;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function GradientBanner({
  gradient = 'lavenderMint',
  padding = 18,
  children,
  style,
}: GradientBannerProps) {
  const theme = useTheme();
  const preset = theme.gradients[gradient];

  return (
    <LinearGradient
      colors={preset.colors}
      start={preset.start}
      end={preset.end}
      style={[
        styles.banner,
        {
          padding,
          borderRadius: theme.radius.xl,
        },
        theme.shadows.md,
        style,
      ]}
    >
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    gap: 8,
    overflow: 'hidden',
  },
});
