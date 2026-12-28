import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PlayButton, PlayCard, PlayIcon, PlayText } from './ui';

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'sparkles-outline',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <PlayCard variant="cream" shadow="sm" padding={24} style={styles.container}>
      <PlayIcon name={icon} tone="lavender" size="lg" />
      <PlayText variant="heading" align="center">
        {title}
      </PlayText>
      <PlayText variant="body" tone="muted" align="center">
        {description}
      </PlayText>
      {actionLabel && onAction ? (
        <View style={styles.action}>
          <PlayButton
            label={actionLabel}
            onPress={onAction}
            variant="gradient"
            gradient="hero"
          />
        </View>
      ) : null}
    </PlayCard>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 10 },
  action: { marginTop: 6 },
});
