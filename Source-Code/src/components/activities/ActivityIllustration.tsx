import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { DOMAIN_GARDEN_CONFIG } from '../garden/DomainGardenIllustration';
import { DevelopmentDomain } from '../../types/models';
import { useTheme } from '../../theme';

interface ActivityIllustrationProps {
  domain: DevelopmentDomain;
  size?: 'sm' | 'lg';
}

const ACTIVITY_ICONS: Record<
  DevelopmentDomain,
  { main: keyof typeof Ionicons.glyphMap; sub: keyof typeof Ionicons.glyphMap }
> = {
  physical: { main: 'bicycle-outline', sub: 'footsteps-outline' },
  cognitive: { main: 'extension-puzzle-outline', sub: 'sparkles-outline' },
  language: { main: 'book-outline', sub: 'chatbubbles-outline' },
  social: { main: 'people-outline', sub: 'happy-outline' },
  emotional: { main: 'heart-outline', sub: 'sunny-outline' },
};

export function ActivityIllustration({
  domain,
  size = 'sm',
}: ActivityIllustrationProps) {
  const theme = useTheme();
  const cfg = DOMAIN_GARDEN_CONFIG[domain];
  const preset = theme.gradients[cfg.gradient];
  const icons = ACTIVITY_ICONS[domain];

  const boxSize = size === 'lg' ? 84 : 56;
  const mainGlyph = size === 'lg' ? 36 : 24;
  const subGlyph = size === 'lg' ? 16 : 12;

  return (
    <View style={[styles.wrap, { width: boxSize, height: boxSize }]}>
      <LinearGradient
        colors={preset.colors}
        start={preset.start}
        end={preset.end}
        style={[
          styles.box,
          {
            width: boxSize,
            height: boxSize,
            borderRadius: size === 'lg' ? 24 : 16,
          },
          theme.shadows.sm,
        ]}
      >
        <Ionicons name={icons.main} size={mainGlyph} color={cfg.accentColor} />
      </LinearGradient>

      <View
        style={[
          styles.badge,
          {
            backgroundColor: theme.colors.surface,
            borderColor: cfg.accentColor,
            width: size === 'lg' ? 28 : 22,
            height: size === 'lg' ? 28 : 22,
            borderRadius: size === 'lg' ? 14 : 11,
          },
        ]}
      >
        <Ionicons name={icons.sub} size={subGlyph} color={cfg.accentColor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
