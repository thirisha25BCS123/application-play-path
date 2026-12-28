import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CelebrationEvent } from '../../types/models';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../theme';
import { GradientBanner, PlayButton, PlayIcon, PlayText } from '../ui';

interface CelebrationOverlayProps {
  event: CelebrationEvent | null;
  reducedMotionPreference: 'system' | 'on' | 'off';
  onDismiss: () => void;
}

const CONFETTI_COLORS = [
  '#B8A9E8', // Lavender
  '#6B57B8', // Lavender deep
  '#9BE0C8', // Mint
  '#2C8A6E', // Mint deep
  '#FFC4A3', // Peach
  '#C96A3B', // Peach deep
  '#A6D8FA', // Sky Blue
  '#2B79B8', // Sky Blue deep
  '#F7D560', // Warm Star Gold
];

const CONFETTI_COUNT = 24;

interface ConfettiPieceSpec {
  id: number;
  startXPercent: number;
  driftX: number;
  delay: number;
  duration: number;
  size: number;
  color: string;
  rotation: number;
  isStar: boolean;
}

export function CelebrationOverlay({
  event,
  reducedMotionPreference,
  onDismiss,
}: CelebrationOverlayProps) {
  const theme = useTheme();
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion(reducedMotionPreference);

  const cardScale = useRef(new Animated.Value(reducedMotion ? 1 : 0.78)).current;
  const cardOpacity = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  const starPulse = useRef(new Animated.Value(1)).current;
  const confettiAnims = useRef(
    Array.from({ length: CONFETTI_COUNT }, () => new Animated.Value(0))
  ).current;

  const pieces = useMemo<ConfettiPieceSpec[]>(() => {
    return Array.from({ length: CONFETTI_COUNT }, (_, idx) => ({
      id: idx,
      startXPercent: ((idx * 17 + 7) % 92) + 4,
      driftX: ((idx % 2 === 0 ? 1 : -1) * (18 + (idx % 5) * 10)),
      delay: (idx % 8) * 65,
      duration: 1800 + (idx % 5) * 260,
      size: idx % 3 === 0 ? 13 : 9,
      color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
      rotation: (idx % 2 === 0 ? 1 : -1) * (240 + (idx % 4) * 90),
      isStar: idx % 4 === 0,
    }));
  }, []);

  useEffect(() => {
    if (!event) return;

    if (reducedMotion) {
      cardScale.setValue(1);
      cardOpacity.setValue(1);
      starPulse.setValue(1);
      confettiAnims.forEach((a) => a.setValue(0));
      return;
    }

    cardScale.setValue(0.75);
    cardOpacity.setValue(0);
    starPulse.setValue(1);
    confettiAnims.forEach((a) => a.setValue(0));

    const entryAnim = Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 240,
        useNativeDriver: true,
      }),
      Animated.spring(cardScale, {
        toValue: 1,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
    ]);

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(starPulse, {
          toValue: 1.14,
          duration: 520,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(starPulse, {
          toValue: 1,
          duration: 520,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    const confettiBurst = Animated.parallel(
      confettiAnims.map((anim, idx) =>
        Animated.timing(anim, {
          toValue: 1,
          duration: pieces[idx].duration,
          delay: pieces[idx].delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      )
    );

    entryAnim.start();
    pulseLoop.start();
    confettiBurst.start();

    return () => {
      entryAnim.stop();
      pulseLoop.stop();
      confettiBurst.stop();
    };
  }, [event, reducedMotion, cardOpacity, cardScale, starPulse, confettiAnims, pieces]);

  if (!event) return null;

  const iconName: keyof typeof Ionicons.glyphMap =
    event.kind === 'badge'
      ? 'trophy'
      : event.kind === 'activity'
      ? 'color-palette'
      : event.kind === 'milestone'
      ? 'flower'
      : 'sparkles';

  return (
    <Modal
      visible={Boolean(event)}
      transparent
      animationType={reducedMotion ? 'none' : 'fade'}
      onRequestClose={onDismiss}
      accessibilityViewIsModal
    >
      <Pressable
        style={styles.backdrop}
        onPress={onDismiss}
        accessibilityLabel="Dismiss celebration"
      >
        {!reducedMotion ? (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {pieces.map((piece, idx) => {
              const progress = confettiAnims[idx];
              const translateY = progress.interpolate({
                inputRange: [0, 1],
                outputRange: [-36, height * 0.88],
              });
              const translateX = progress.interpolate({
                inputRange: [0, 0.5, 1],
                outputRange: [0, piece.driftX, piece.driftX * 0.6],
              });
              const rotate = progress.interpolate({
                inputRange: [0, 1],
                outputRange: ['0deg', `${piece.rotation}deg`],
              });
              const opacity = progress.interpolate({
                inputRange: [0, 0.12, 0.8, 1],
                outputRange: [0, 1, 0.95, 0],
              });
              const leftPx = (piece.startXPercent / 100) * width;

              return (
                <Animated.View
                  key={piece.id}
                  style={[
                    styles.confettiPiece,
                    {
                      left: leftPx,
                      opacity,
                      transform: [{ translateY }, { translateX }, { rotate }],
                    },
                  ]}
                >
                  {piece.isStar ? (
                    <Ionicons
                      name="star"
                      size={piece.size + 4}
                      color={piece.color}
                    />
                  ) : (
                    <View
                      style={{
                        width: piece.size,
                        height: piece.size * 1.45,
                        borderRadius: 3,
                        backgroundColor: piece.color,
                      }}
                    />
                  )}
                </Animated.View>
              );
            })}
          </View>
        ) : null}

        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={styles.cardWrap}
        >
          <Animated.View
            style={{
              opacity: cardOpacity,
              transform: [{ scale: cardScale }],
            }}
          >
            <GradientBanner gradient="lavenderMint" padding={24}>
              <View style={styles.content}>
                <View style={styles.iconRow}>
                  <Ionicons
                    name="star"
                    size={18}
                    color={theme.palette.peachDeep}
                    style={styles.sideStar}
                  />
                  <Animated.View
                    style={{ transform: [{ scale: starPulse }] }}
                  >
                    <PlayIcon name={iconName} tone="cream" size="lg" />
                  </Animated.View>
                  <Ionicons
                    name="star"
                    size={18}
                    color={theme.palette.skyBlueDeep}
                    style={styles.sideStar}
                  />
                </View>

                <PlayText variant="overline" tone="primary" align="center">
                  {event.kind === 'badge'
                    ? 'ACHIEVEMENT UNLOCKED'
                    : event.kind === 'activity'
                    ? 'ACTIVITY COMPLETE'
                    : event.kind === 'milestone'
                    ? 'MILESTONE CELEBRATION'
                    : 'WONDERFUL MOMENT'}
                </PlayText>

                <PlayText variant="title" align="center">
                  {event.title}
                </PlayText>

                <PlayText variant="body" tone="muted" align="center">
                  {event.message}
                </PlayText>

                {event.starsEarned > 0 ? (
                  <View
                    style={[
                      styles.starPill,
                      {
                        backgroundColor: theme.colors.surface,
                        borderRadius: theme.radius.pill,
                      },
                      theme.shadows.sm,
                    ]}
                  >
                    <Ionicons
                      name="star"
                      size={16}
                      color={theme.palette.peachDeep}
                    />
                    <PlayText variant="label" color={theme.palette.peachDeep}>
                      +{event.starsEarned} Star
                      {event.starsEarned === 1 ? '' : 's'} Earned!
                    </PlayText>
                  </View>
                ) : null}

                {event.unlockedBadges && event.unlockedBadges.length > 0 ? (
                  <View
                    style={[
                      styles.badgeBox,
                      {
                        backgroundColor: theme.colors.surface,
                        borderRadius: theme.radius.md,
                      },
                    ]}
                  >
                    <PlayText variant="overline" tone="primary" align="center">
                      New Badge{event.unlockedBadges.length > 1 ? 's' : ''}{' '}
                      Unlocked
                    </PlayText>
                    <View style={styles.badgeList}>
                      {event.unlockedBadges.map((title) => (
                        <View
                          key={title}
                          style={[
                            styles.badgeChip,
                            {
                              backgroundColor: theme.colors.mintSoft,
                              borderRadius: theme.radius.pill,
                            },
                          ]}
                        >
                          <Ionicons
                            name="ribbon"
                            size={14}
                            color={theme.colors.success}
                          />
                          <PlayText variant="label" tone="success">
                            {title}
                          </PlayText>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : null}

                <View style={styles.buttonWrap}>
                  <PlayButton
                    label="Yay! Continue"
                    variant="gradient"
                    gradient="hero"
                    size="lg"
                    onPress={onDismiss}
                    fullWidth
                  />
                </View>

                {reducedMotion ? (
                  <PlayText variant="caption" tone="subtle" align="center">
                    Reduced motion is enabled
                  </PlayText>
                ) : null}
              </View>
            </GradientBanner>
          </Animated.View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(22, 18, 34, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  confettiPiece: {
    position: 'absolute',
    top: 0,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 380,
  },
  content: {
    alignItems: 'center',
    gap: 10,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  sideStar: {
    opacity: 0.9,
  },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 2,
  },
  badgeBox: {
    width: '100%',
    padding: 12,
    gap: 8,
  },
  badgeList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  buttonWrap: {
    width: '100%',
    marginTop: 6,
  },
});
