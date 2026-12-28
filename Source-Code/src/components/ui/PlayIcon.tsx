import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

export type PlayIconTone =
  | 'lavender'
  | 'mint'
  | 'peach'
  | 'sky'
  | 'cream'
  | 'neutral';

export type PlayIconSize = 'sm' | 'md' | 'lg';

interface PlayIconProps {
  name: keyof typeof Ionicons.glyphMap;
  tone?: PlayIconTone;
  size?: PlayIconSize;
  badge?: boolean;
  color?: string;
  style?: ViewStyle;
}

const ICON_SIZES: Record<PlayIconSize, { box: number; glyph: number }> = {
  sm: { box: 32, glyph: 16 },
  md: { box: 42, glyph: 20 },
  lg: { box: 54, glyph: 26 },
};

export function PlayIcon({
  name,
  tone = 'lavender',
  size = 'md',
  badge = true,
  color,
  style,
}: PlayIconProps) {
  const theme = useTheme();
  const dims = ICON_SIZES[size];

  const toneMap: Record<PlayIconTone, { bg: string; fg: string }> = {
    lavender: { bg: theme.colors.lavenderSoft, fg: theme.palette.lavenderDeep },
    mint: { bg: theme.colors.mintSoft, fg: theme.palette.mintDeep },
    peach: { bg: theme.colors.peachSoft, fg: theme.palette.peachDeep },
    sky: { bg: theme.colors.skyBlueSoft, fg: theme.palette.skyBlueDeep },
    cream: { bg: theme.colors.cream, fg: theme.colors.text },
    neutral: { bg: theme.colors.surfaceAlt, fg: theme.colors.textMuted },
  };

  const palette = toneMap[tone];
  const glyphColor = color ?? (theme.isDark && tone !== 'cream' ? theme.colors[tone === 'sky' ? 'skyBlue' : tone === 'neutral' ? 'textMuted' : tone] : palette.fg);

  if (!badge) {
    return <Ionicons name={name} size={dims.glyph} color={glyphColor} />;
  }

  return (
    <View
      style={[
        styles.badge,
        {
          width: dims.box,
          height: dims.box,
          borderRadius: dims.box / 2,
          backgroundColor: palette.bg,
        },
        style,
      ]}
    >
      <Ionicons name={name} size={dims.glyph} color={glyphColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
