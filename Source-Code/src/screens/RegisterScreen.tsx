import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenContainer } from '../components/ScreenContainer';
import {
  GradientBanner,
  PlayButton,
  PlayCard,
  PlayIcon,
  PlayInput,
  PlayText,
} from '../components/ui';
import { usePlayPath } from '../context/PlayPathContext';
import { RootStackParamList } from '../navigation/types';

export function RegisterScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { completeOnboarding } = usePlayPath();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleRegister = () => {
    const trimmedEmail = email.trim();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    completeOnboarding(trimmedEmail);
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  const handleGuest = () => {
    completeOnboarding(null);
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  return (
    <ScreenContainer>
      <GradientBanner gradient="peachSky" padding={22}>
        <PlayIcon name="sparkles-outline" tone="cream" size="md" />
        <PlayText variant="title">Join PlayPath</PlayText>
        <PlayText variant="body" tone="muted">
          Create your parent account to personalize milestones, activities, and reports.
        </PlayText>
      </GradientBanner>

      <PlayCard variant="surface" shadow="md" padding={20}>
        <PlayInput
          label="Parent / Caregiver Name"
          placeholder="Your full name"
          leftIcon="person-outline"
          value={name}
          onChangeText={setName}
        />
        <PlayInput
          label="Email"
          placeholder="parent@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          leftIcon="mail-outline"
          value={email}
          onChangeText={setEmail}
        />
        <PlayInput
          label="Password"
          placeholder="At least 6 characters"
          helperText="Supabase Auth syncs when backend keys are configured in .env."
          secureTextEntry
          leftIcon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
        />

        {error ? (
          <PlayText variant="caption" tone="danger">
            {error}
          </PlayText>
        ) : null}

        <PlayButton
          label="Create Account"
          onPress={handleRegister}
          variant="gradient"
          gradient="hero"
          size="lg"
          fullWidth
        />

        <PlayButton
          label="Continue Offline as Guest"
          onPress={handleGuest}
          variant="outline"
          size="md"
          fullWidth
        />
      </PlayCard>

      <View style={styles.switchRow}>
        <PlayText variant="body" tone="muted">
          Already have an account?
        </PlayText>
        <Pressable onPress={() => navigation.replace('Login')}>
          <PlayText variant="bodyStrong" tone="primary">
            Log in
          </PlayText>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
});
