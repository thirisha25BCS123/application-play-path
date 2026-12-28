import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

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
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
        },
      ]}
    >
      <Ionicons name={icon} size={32} color={theme.colors.primary} />
      <Text style={[theme.typography.heading, { color: theme.colors.text, textAlign: 'center' }]}>
        {title}
      </Text>
      <Text style={[theme.typography.body, { color: theme.colors.textMuted, textAlign: 'center' }]}>
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          style={[
            styles.button,
            { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill },
          ]}
        >
          <Text style={[theme.typography.label, { color: '#FFFFFF' }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, borderWidth: 1, alignItems: 'center', gap: 10 },
  button: { paddingHorizontal: 20, paddingVertical: 10, marginTop: 6 },
});
