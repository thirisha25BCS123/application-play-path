import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { ALL_DOMAINS, DOMAIN_META } from '../data/ageBands';
import { DevelopmentDomain } from '../types/models';
import { useTheme } from '../theme/ThemeContext';

interface DomainFilterBarProps {
  selected: DevelopmentDomain | 'all';
  onSelect: (domain: DevelopmentDomain | 'all') => void;
}

export function DomainFilterBar({ selected, onSelect }: DomainFilterBarProps) {
  const theme = useTheme();
  const options: Array<{ id: DevelopmentDomain | 'all'; label: string; color: string }> = [
    { id: 'all', label: 'All', color: theme.colors.primary },
    ...ALL_DOMAINS.map((id) => ({
      id,
      label: DOMAIN_META[id].shortLabel,
      color: DOMAIN_META[id].color,
    })),
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {options.map((opt) => {
        const active = selected === opt.id;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? opt.color : theme.colors.surface,
                borderColor: active ? opt.color : theme.colors.border,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.label,
                { color: active ? '#FFFFFF' : theme.colors.text },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1 },
});
