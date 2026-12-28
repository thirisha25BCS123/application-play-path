import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GardenPlant } from '../../services/gardenService';
import { useTheme } from '../../theme';
import { PlayText } from '../ui';

interface GardenPlantTileProps {
  plant: GardenPlant;
  onPress: () => void;
}

export function GardenPlantTile({ plant, onPress }: GardenPlantTileProps) {
  const theme = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.1,
        useNativeDriver: true,
        speed: 18,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 16,
      }),
    ]).start();
  }, [plant.stage, scaleAnim]);

  const stemColor = theme.palette.mintDeep;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: theme.colors.surface,
          borderColor:
            plant.stage === 'bloom' ? plant.petalColor : theme.colors.border,
          borderRadius: theme.radius.lg,
          opacity: pressed ? 0.88 : 1,
        },
        theme.shadows.sm,
      ]}
    >
      <Animated.View
        style={[styles.plantVisual, { transform: [{ scale: scaleAnim }] }]}
      >
        {plant.stage === 'bloom' ? (
          <View style={styles.flowerWrap}>
            <View style={styles.petalsCluster}>
              <View
                style={[
                  styles.petal,
                  styles.petalTop,
                  { backgroundColor: plant.petalColor },
                ]}
              />
              <View
                style={[
                  styles.petal,
                  styles.petalLeft,
                  { backgroundColor: plant.petalColor },
                ]}
              />
              <View
                style={[
                  styles.petal,
                  styles.petalRight,
                  { backgroundColor: plant.petalColor },
                ]}
              />
              <View
                style={[
                  styles.petal,
                  styles.petalBottom,
                  { backgroundColor: plant.petalColor },
                ]}
              />
              <View
                style={[
                  styles.flowerCenter,
                  { backgroundColor: theme.palette.peach },
                ]}
              />
            </View>
            <View style={[styles.stem, { backgroundColor: stemColor }]} />
            <View
              style={[
                styles.leafLeft,
                { backgroundColor: theme.palette.mint },
              ]}
            />
            <View
              style={[
                styles.leafRight,
                { backgroundColor: theme.palette.mint },
              ]}
            />
          </View>
        ) : plant.stage === 'sprout' ? (
          <View style={styles.sproutWrap}>
            <View style={styles.sproutLeaves}>
              <View
                style={[
                  styles.sproutLeaf,
                  styles.sproutLeafL,
                  { backgroundColor: theme.palette.mintDeep },
                ]}
              />
              <View
                style={[
                  styles.sproutLeaf,
                  styles.sproutLeafR,
                  { backgroundColor: theme.palette.mint },
                ]}
              />
            </View>
            <View
              style={[styles.sproutStem, { backgroundColor: stemColor }]}
            />
          </View>
        ) : (
          <View style={styles.seedWrap}>
            <Ionicons
              name="ellipse"
              size={14}
              color={theme.palette.peachDeep}
            />
          </View>
        )}

        <View
          style={[
            styles.soilMound,
            { backgroundColor: theme.isDark ? '#4E3B31' : '#D9B99B' },
          ]}
        />
      </Animated.View>

      <PlayText variant="caption" numberOfLines={2} align="center" style={styles.title}>
        {plant.milestone.title}
      </PlayText>

      <View
        style={[
          styles.stagePill,
          {
            backgroundColor:
              plant.stage === 'bloom'
                ? theme.colors.mintSoft
                : plant.stage === 'sprout'
                ? theme.colors.peachSoft
                : theme.colors.surfaceAlt,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <PlayText
          variant="overline"
          color={
            plant.stage === 'bloom'
              ? theme.colors.success
              : plant.stage === 'sprout'
              ? theme.colors.warning
              : theme.colors.textMuted
          }
        >
          {plant.stage === 'bloom'
            ? 'Bloomed'
            : plant.stage === 'sprout'
            ? 'Growing'
            : 'Seed'}
        </PlayText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: 124,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 6,
  },
  plantVisual: {
    width: 64,
    height: 66,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  flowerWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 54,
  },
  petalsCluster: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petal: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    opacity: 0.92,
  },
  petalTop: { top: 0 },
  petalBottom: { bottom: 0 },
  petalLeft: { left: 0 },
  petalRight: { right: 0 },
  flowerCenter: {
    width: 12,
    height: 12,
    borderRadius: 6,
    zIndex: 2,
  },
  stem: {
    width: 4,
    height: 22,
    borderRadius: 2,
  },
  leafLeft: {
    position: 'absolute',
    bottom: 6,
    left: 2,
    width: 12,
    height: 7,
    borderTopLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  leafRight: {
    position: 'absolute',
    bottom: 10,
    right: 2,
    width: 12,
    height: 7,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 8,
  },
  sproutWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 44,
  },
  sproutLeaves: {
    flexDirection: 'row',
    gap: 2,
  },
  sproutLeaf: {
    width: 12,
    height: 8,
    borderRadius: 6,
  },
  sproutLeafL: {
    transform: [{ rotate: '-25deg' }],
  },
  sproutLeafR: {
    transform: [{ rotate: '25deg' }],
  },
  sproutStem: {
    width: 3,
    height: 16,
    borderRadius: 2,
  },
  seedWrap: {
    marginBottom: 2,
  },
  soilMound: {
    width: 46,
    height: 10,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  title: {
    minHeight: 34,
  },
  stagePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
