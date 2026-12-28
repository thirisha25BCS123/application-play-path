import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { ProgressCard } from '../components/ProgressCard';
import { EmptyState } from '../components/EmptyState';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import {
  calculateAgeInMonths,
  formatAgeLabel,
  getAgeBandForMonths,
} from '../data/ageBands';
import { computeOverallProgress, getGuidanceItems } from '../services/reportService';
import { RootStackParamList } from '../navigation/types';

export function HomeScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { activeChild, state } = usePlayPath();

  const overall = computeOverallProgress(
    activeChild?.id ?? null,
    state.milestoneRecords
  );
  const guidanceItems = getGuidanceItems(
    activeChild?.id ?? null,
    state.milestoneRecords
  );

  const ageBand = activeChild
    ? getAgeBandForMonths(calculateAgeInMonths(activeChild.dateOfBirth))
    : null;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <Text style={[theme.typography.title, { color: theme.colors.text }]}>
            PlayPath
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            Early childhood milestones (0–5 years)
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => navigation.navigate('Profiles')}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Ionicons name="people-outline" size={20} color={theme.colors.text} />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Settings')}
            style={[
              styles.iconButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Ionicons name="settings-outline" size={20} color={theme.colors.text} />
          </Pressable>
        </View>
      </View>

      {!activeChild ? (
        <EmptyState
          icon="happy-outline"
          title="Add your child's profile"
          description="Create a profile with date of birth to unlock age-wise milestones, activities, and progress reports."
          actionLabel="Add Child Profile"
          onAction={() => navigation.navigate('Profiles')}
        />
      ) : (
        <>
          <Pressable
            onPress={() => navigation.navigate('Profiles')}
            style={[
              styles.childCard,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.lg,
              },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: activeChild.avatarColor }]}>
              <Text style={styles.avatarText}>
                {activeChild.name.slice(0, 1).toUpperCase()}
              </Text>
            </View>
            <View style={styles.flex}>
              <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                {activeChild.name}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
                {formatAgeLabel(activeChild.dateOfBirth)} • Age band {ageBand?.label}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
          </Pressable>

          <ProgressCard
            title="Overall Milestone Progress"
            subtitle={`${overall.achieved} achieved • ${overall.emerging} emerging of ${overall.total}`}
            percent={overall.percent}
          />

          <View
            style={[
              styles.infoCard,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radius.lg,
              },
            ]}
          >
            <Text style={[theme.typography.subheading, { color: theme.colors.primary }]}>
              Stage Focus: {ageBand?.label}
            </Text>
            <Text style={[theme.typography.body, { color: theme.colors.text }]}>
              {ageBand?.summary}. Use the Milestones tab to record progress across physical, cognitive, language, social, and emotional domains.
            </Text>
          </View>

          {guidanceItems.length > 0 ? (
            <View
              style={[
                styles.infoCard,
                {
                  backgroundColor: theme.colors.dangerSoft,
                  borderRadius: theme.radius.lg,
                },
              ]}
            >
              <Text style={[theme.typography.subheading, { color: theme.colors.danger }]}>
                Developmental Awareness ({guidanceItems.length})
              </Text>
              <Text style={[theme.typography.body, { color: theme.colors.text }]}>
                Some key milestones are still marked "Not Yet". Review them in Reports for guidance on when to check in with your pediatrician.
              </Text>
            </View>
          ) : null}
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconButton: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  childCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  infoCard: { padding: 16, gap: 6 },
});
