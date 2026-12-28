import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { DevelopmentDomain } from '../../types/models';
import { GradientName, useTheme } from '../../theme';

interface DomainGardenIllustrationProps {
  domain: DevelopmentDomain;
  size?: 'sm' | 'lg';
}

export const DOMAIN_GARDEN_CONFIG: Record<
  DevelopmentDomain,
  {
    gardenName: string;
    tagline: string;
    gradient: GradientName;
    mainIcon: keyof typeof Ionicons.glyphMap;
    accentIcon: keyof typeof Ionicons.glyphMap;
    cardBgKey: 'mintSoft' | 'skyBlueSoft' | 'lavenderSoft' | 'peachSoft' | 'cream';
    accentColor: string;
  }
> = {
  physical: {
    gardenName: 'Mint Meadow',
    tagline: 'Balance, strength & motor coordination',
    gradient: 'mintCalm',
    mainIcon: 'walk',
    accentIcon: 'leaf',
    cardBgKey: 'mintSoft',
    accentColor: '#2C8A6E',
  },
  cognitive: {
    gardenName: 'Sky Observatory',
    tagline: 'Curiosity, sorting & problem solving',
    gradient: 'skyGlow',
    mainIcon: 'bulb',
    accentIcon: 'shapes',
    cardBgKey: 'skyBlueSoft',
    accentColor: '#2B79B8',
  },
  language: {
    gardenName: 'Lavender Grove',
    tagline: 'First words, listening & storytelling',
    gradient: 'lavenderMint',
    mainIcon: 'chatbubble-ellipses',
    accentIcon: 'musical-notes',
    cardBgKey: 'lavenderSoft',
    accentColor: '#6B57B8',
  },
  social: {
    gardenName: 'Peach Courtyard',
    tagline: 'Sharing, pretend play & friendships',
    gradient: 'peachWarm',
    mainIcon: 'people',
    accentIcon: 'sunny',
    cardBgKey: 'peachSoft',
    accentColor: '#C96A3B',
  },
  emotional: {
    gardenName: 'Rosewood Sanctuary',
    tagline: 'Feelings, empathy & calm self-regulation',
    gradient: 'peachSky',
    mainIcon: 'heart',
    accentIcon: 'sparkles',
    cardBgKey: 'cream',
    accentColor: '#B85D82',
  },
};

export function DomainGardenIllustration({
  domain,
  size = 'sm',
}: DomainGardenIllustrationProps) {
  const theme = useTheme();
  const cfg = DOMAIN_GARDEN_CONFIG[domain];
  const preset = theme.gradients[cfg.gradient];
  const boxSize = size === 'lg' ? 88 : 58;
  const mainGlyph = size === 'lg' ? 36 : 24;
  const subGlyph = size === 'lg' ? 18 : 13;

  return (
    <View style={[styles.wrap, { width: boxSize, height: boxSize }]}>
      <LinearGradient
        colors={preset.colors}
        start={preset.start}
        end={preset.end}
        style={[
          styles.circle,
          {
            width: boxSize,
            height: boxSize,
            borderRadius: boxSize / 2,
          },
          theme.shadows.sm,
        ]}
      >
        <Ionicons name={cfg.mainIcon} size={mainGlyph} color={cfg.accentColor} />
      </LinearGradient>

      <View
        style={[
          styles.badge,
          {
            backgroundColor: theme.colors.surface,
            borderColor: cfg.accentColor,
            width: size === 'lg' ? 30 : 22,
            height: size === 'lg' ? 30 : 22,
            borderRadius: size === 'lg' ? 15 : 11,
          },
        ]}
      >
        <Ionicons name={cfg.accentIcon} size={subGlyph} color={cfg.accentColor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
