import React, { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PlayButton, PlayText } from '../components/ui';
import {
  OnboardingIllustration,
  OnboardingIllustrationKind,
} from '../components/onboarding/OnboardingIllustration';
import { usePlayPath } from '../context/PlayPathContext';
import { useResponsive, useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

interface Slide {
  id: string;
  kind: OnboardingIllustrationKind;
  badge: string;
  title: string;
  description: string;
}

const SLIDES: Slide[] = [
  {
    id: 'milestones',
    kind: 'milestones',
    badge: 'AGES 0 TO 5',
    title: 'Track Every Little Milestone',
    description:
      'Follow age-wise growth across physical, cognitive, language, social, and emotional development with gentle guidance.',
  },
  {
    id: 'activities',
    kind: 'activities',
    badge: 'PLAY & LEARN',
    title: 'Discover Daily Learning Activities',
    description:
      'Explore simple, playful ideas tailored to your child’s stage using everyday household items — no prep stress.',
  },
  {
    id: 'progress',
    kind: 'progress',
    badge: 'CLEAR INSIGHTS',
    title: 'Understand Progress at a Glance',
    description:
      'View domain summaries, celebrate achievements, and know when it may help to check in with your pediatrician.',
  },
];

export function OnboardingScreen() {
  const theme = useTheme();
  const { width, contentMaxWidth } = useResponsive();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { completeOnboarding } = usePlayPath();

  const listRef = useRef<FlatList<Slide>>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = useState(0);

  const slideWidth = Math.min(width, contentMaxWidth);
  const isLast = activeIndex === SLIDES.length - 1;

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / slideWidth);
    setActiveIndex(Math.max(0, Math.min(SLIDES.length - 1, idx)));
  };

  const handleNext = () => {
    if (isLast) {
      navigation.navigate('Register');
      return;
    }
    const nextIdx = activeIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIdx, animated: true });
    setActiveIndex(nextIdx);
  };

  const handleSkipToApp = () => {
    completeOnboarding(null);
    navigation.replace('MainTabs');
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
    >
      <View style={[styles.shell, { maxWidth: contentMaxWidth }]}>
        <View style={styles.topBar}>
          <PlayText variant="heading" color={theme.colors.primary}>
            PlayPath
          </PlayText>
          <Pressable onPress={handleSkipToApp} hitSlop={10}>
            <PlayText variant="label" tone="muted">
              Skip
            </PlayText>
          </Pressable>
        </View>

        <Animated.FlatList
          ref={listRef}
          data={SLIDES}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={slideWidth}
          bounces={false}
          onMomentumScrollEnd={handleScrollEnd}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={16}
          renderItem={({ item, index }) => {
            const inputRange = [
              (index - 1) * slideWidth,
              index * slideWidth,
              (index + 1) * slideWidth,
            ];
            const scale = scrollX.interpolate({
              inputRange,
              outputRange: [0.88, 1, 0.88],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.45, 1, 0.45],
              extrapolate: 'clamp',
            });

            return (
              <View style={[styles.slide, { width: slideWidth }]}>
                <Animated.View
                  style={{ transform: [{ scale }], opacity }}
                >
                  <OnboardingIllustration kind={item.kind} />
                </Animated.View>

                <View style={styles.copy}>
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: theme.colors.lavenderSoft,
                        borderRadius: theme.radius.pill,
                      },
                    ]}
                  >
                    <PlayText variant="overline" tone="primary">
                      {item.badge}
                    </PlayText>
                  </View>
                  <PlayText variant="display" align="center">
                    {item.title}
                  </PlayText>
                  <PlayText variant="body" tone="muted" align="center" style={styles.desc}>
                    {item.description}
                  </PlayText>
                </View>
              </View>
            );
          }}
        />

        <View style={styles.footer}>
          <View style={styles.dots}>
            {SLIDES.map((slide, idx) => {
              const inputRange = [
                (idx - 1) * slideWidth,
                idx * slideWidth,
                (idx + 1) * slideWidth,
              ];
              const dotWidth = scrollX.interpolate({
                inputRange,
                outputRange: [8, 28, 8],
                extrapolate: 'clamp',
              });
              const dotOpacity = scrollX.interpolate({
                inputRange,
                outputRange: [0.35, 1, 0.35],
                extrapolate: 'clamp',
              });
              return (
                <Animated.View
                  key={slide.id}
                  style={[
                    styles.dot,
                    {
                      width: dotWidth,
                      opacity: dotOpacity,
                      backgroundColor: theme.colors.primary,
                    },
                  ]}
                />
              );
            })}
          </View>

          <PlayButton
            label={isLast ? 'Create Free Account' : 'Next'}
            onPress={handleNext}
            variant="gradient"
            gradient="hero"
            size="lg"
            rightIcon={isLast ? 'arrow-forward' : 'chevron-forward'}
            fullWidth
          />

          <View style={styles.authRow}>
            <PlayButton
              label="Log In"
              onPress={() => navigation.navigate('Login')}
              variant="soft"
              size="md"
              style={styles.authBtn}
            />
            <PlayButton
              label="Continue Offline"
              onPress={handleSkipToApp}
              variant="outline"
              size="md"
              style={styles.authBtn}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  shell: { flex: 1, width: '100%', alignSelf: 'center' },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 18,
  },
  copy: {
    alignItems: 'center',
    gap: 10,
    maxWidth: 420,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  desc: {
    paddingHorizontal: 8,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 12,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  dot: {
    height: 8,
    borderRadius: 999,
  },
  authRow: {
    flexDirection: 'row',
    gap: 10,
  },
  authBtn: {
    flex: 1,
  },
});
