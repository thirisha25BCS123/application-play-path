import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';
import { formatAgeLabel } from '../data/ageBands';

const AVATAR_COLORS = ['#2E7D6B', '#3B6FD8', '#8B5CF6', '#D97706', '#D9467A'];

export function ProfilesScreen() {
  const theme = useTheme();
  const { state, addChild, selectChild, deleteChild } = usePlayPath();
  const [name, setName] = useState('');
  const [dob, setDob] = useState('2024-06-15');
  const [color, setColor] = useState(AVATAR_COLORS[0]);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = () => {
    if (!name.trim()) {
      setError('Please enter a name.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob.trim())) {
      setError('Use date format YYYY-MM-DD.');
      return;
    }
    setError(null);
    addChild(name, dob, color);
    setName('');
  };

  return (
    <ScreenContainer>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.lg,
          },
        ]}
      >
        <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
          Add Child Profile
        </Text>
        <TextInput
          placeholder="Child's name"
          placeholderTextColor={theme.colors.textMuted}
          value={name}
          onChangeText={setName}
          style={[
            styles.input,
            {
              color: theme.colors.text,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.background,
              borderRadius: theme.radius.sm,
            },
          ]}
        />
        <TextInput
          placeholder="Date of birth (YYYY-MM-DD)"
          placeholderTextColor={theme.colors.textMuted}
          value={dob}
          onChangeText={setDob}
          style={[
            styles.input,
            {
              color: theme.colors.text,
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.background,
              borderRadius: theme.radius.sm,
            },
          ]}
        />
        <View style={styles.colorRow}>
          {AVATAR_COLORS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.swatch,
                {
                  backgroundColor: c,
                  borderWidth: color === c ? 3 : 0,
                  borderColor: theme.colors.text,
                },
              ]}
            />
          ))}
        </View>
        {error ? (
          <Text style={[theme.typography.caption, { color: theme.colors.danger }]}>
            {error}
          </Text>
        ) : null}
        <Pressable
          onPress={handleAdd}
          style={[
            styles.addBtn,
            { backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill },
          ]}
        >
          <Text style={[theme.typography.label, { color: '#FFFFFF' }]}>
            Save Profile
          </Text>
        </Pressable>
      </View>

      {state.children.map((child) => {
        const active = state.activeChildId === child.id;
        return (
          <View
            key={child.id}
            style={[
              styles.profileRow,
              {
                backgroundColor: theme.colors.surface,
                borderColor: active ? theme.colors.primary : theme.colors.border,
                borderRadius: theme.radius.md,
              },
            ]}
          >
            <Pressable
              onPress={() => selectChild(child.id)}
              style={styles.profileInfo}
            >
              <View style={[styles.avatar, { backgroundColor: child.avatarColor }]}>
                <Text style={styles.avatarText}>
                  {child.name.slice(0, 1).toUpperCase()}
                </Text>
              </View>
              <View>
                <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
                  {child.name} {active ? '(Active)' : ''}
                </Text>
                <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
                  DOB: {child.dateOfBirth} • {formatAgeLabel(child.dateOfBirth)}
                </Text>
              </View>
            </Pressable>
            <Pressable onPress={() => deleteChild(child.id)}>
              <Text style={[theme.typography.label, { color: theme.colors.danger }]}>
                Remove
              </Text>
            </Pressable>
          </View>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderWidth: 1, gap: 10 },
  input: { borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10 },
  colorRow: { flexDirection: 'row', gap: 10 },
  swatch: { width: 28, height: 28, borderRadius: 14 },
  addBtn: { paddingVertical: 12, alignItems: 'center' },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderWidth: 1,
  },
  profileInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#FFFFFF', fontWeight: '700' },
});
