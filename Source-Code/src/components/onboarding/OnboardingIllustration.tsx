import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';

export type OnboardingIllustrationKind =
  | 'milestones'
  | 'activities'
  | 'progress';

interface OnboardingIllustrationProps {
  kind: OnboardingIllustrationKind;
}

export function OnboardingIllustration({ kind }: OnboardingIllustrationProps) {
  const theme = useTheme();

  if (kind === 'milestones') {
    const preset = theme.gradients.lavenderMint;
    return (
      <View style={styles.stage}>
        <LinearGradient
          colors={preset.colors}
          start={preset.start}
          end={preset.end}
          style={[styles.halo, theme.shadows.md]}
        />
        <View
          style={[
            styles.mainCard,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
            theme.shadows.lg,
          ]}
        >
          {[
            { icon: 'checkmark-circle', color: theme.palette.mintDeep, bar: '82%' },
            { icon: 'checkmark-circle', color: theme.palette.lavenderDeep, bar: '66%' },
            { icon: 'ellipse-outline', color: theme.palette.peachDeep, bar: '54%' },
          ].map((row, i) => (
            <View key={i} style={styles.listRow}>
              <Ionicons
                name={row.icon as keyof typeof Ionicons.glyphMap}
                size={22}
                color={row.color}
              />
              <View
                style={[
                  styles.barTrack,
                  { backgroundColor: theme.colors.surfaceAlt },
                ]}
              >
                <View
                  style={[
                    styles.barFill,
                    { width: row.bar as `${number}%`, backgroundColor: row.color },
                  ]}
                />
              </View>
            </View>
          ))}
        </View>
        <View
          style={[
            styles.badgeTopRight,
            { backgroundColor: theme.colors.peachSoft },
            theme.shadows.sm,
          ]}
        >
          <Ionicons name="sparkles" size={20} color={theme.palette.peachDeep} />
        </View>
        <View
          style={[
            styles.badgeBottomLeft,
            { backgroundColor: theme.colors.skyBlueSoft },
            theme.shadows.sm,
          ]}
        >
          <Ionicons name="walk" size={20} color={theme.palette.skyBlueDeep} />
        </View>
      </View>
    );
  }

  if (kind === 'activities') {
    const preset = theme.gradients.peachSky;
    return (
      <View style={styles.stage}>
        <LinearGradient
          colors={preset.colors}
          start={preset.start}
          end={preset.end}
          style={[styles.halo, theme.shadows.md]}
        />
        <View style={styles.blockCluster}>
          <View
            style={[
              styles.playBlock,
              { backgroundColor: theme.colors.peachSoft },
              theme.shadows.md,
            ]}
          >
            <Ionicons name="color-palette" size={30} color={theme.palette.peachDeep} />
          </View>
          <View
            style={[
              styles.playBlock,
              styles.blockOffset,
              { backgroundColor: theme.colors.lavenderSoft },
              theme.shadows.md,
            ]}
          >
            <Ionicons name="musical-notes" size={28} color={theme.palette.lavenderDeep} />
          </View>
          <View
            style={[
              styles.playBlock,
              { backgroundColor: theme.colors.mintSoft },
              theme.shadows.md,
            ]}
          >
            <Ionicons name="bulb" size={28} color={theme.palette.mintDeep} />
          </View>
          <View
            style={[
              styles.playBlock,
              styles.blockOffset,
              { backgroundColor: theme.colors.skyBlueSoft },
              theme.shadows.md,
            ]}
          >
            <Ionicons name="book" size={28} color={theme.palette.skyBlueDeep} />
          </View>
        </View>
        <View
          style={[
            styles.badgeTopRight,
            { backgroundColor: theme.colors.cream },
            theme.shadows.sm,
          ]}
        >
          <Ionicons name="star" size={20} color={theme.palette.peachDeep} />
        </View>
      </View>
    );
  }

  const preset = theme.gradients.skyGlow;
  return (
    <View style={styles.stage}>
      <LinearGradient
        colors={preset.colors}
        start={preset.start}
        end={preset.end}
        style={[styles.halo, theme.shadows.md]}
      />
      <View
        style={[
          styles.mainCard,
          styles.chartCard,
          { backgroundColor: theme.colors.surface, borderColor: theme.colors.border },
          theme.shadows.lg,
        ]}
      >
        {[
          { height: 42, color: theme.palette.peach },
          { height: 64, color: theme.palette.lavender },
          { height: 82, color: theme.palette.skyBlue },
          { height: 98, color: theme.palette.mint },
          { height: 112, color: theme.palette.lavenderDeep },
        ].map((bar, i) => (
          <View
            key={i}
            style={[
              styles.chartBar,
              { height: bar.height, backgroundColor: bar.color },
            ]}
          />
        ))}
      </View>
      <View
        style={[
          styles.badgeTopRight,
          { backgroundColor: theme.colors.mintSoft },
          theme.shadows.sm,
        ]}
      >
        <Ionicons name="trending-up" size={20} color={theme.palette.mintDeep} />
      </View>
      <View
        style={[
          styles.badgeBottomLeft,
          { backgroundColor: theme.colors.lavenderSoft },
          theme.shadows.sm,
        ]}
      >
        <Ionicons name="heart" size={20} color={theme.palette.lavenderDeep} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 224,
    height: 224,
    borderRadius: 112,
  },
  mainCard: {
    width: 204,
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
  },
  blockCluster: {
    width: 176,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  playBlock: {
    width: 76,
    height: 76,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockOffset: {
    transform: [{ translateY: 10 }],
  },
  chartCard: {
    height: 162,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingBottom: 20,
    gap: 8,
  },
  chartBar: {
    flex: 1,
    borderRadius: 10,
  },
  badgeTopRight: {
    position: 'absolute',
    top: 22,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeBottomLeft: {
    position: 'absolute',
    bottom: 24,
    left: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
