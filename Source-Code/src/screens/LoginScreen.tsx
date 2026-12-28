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

export function LoginScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { completeOnboarding } = usePlayPath();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setError(null);
    completeOnboarding(trimmed);
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  const handleGuest = () => {
    completeOnboarding(null);
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  };

  return (
    <ScreenContainer>
      <GradientBanner gradient="lavenderMint" padding={22}>
        <PlayIcon name="happy-outline" tone="cream" size="md" />
        <PlayText variant="title">Welcome back</PlayText>
        <PlayText variant="body" tone="muted">
          Log in to continue tracking your child’s PlayPath journey.
        </PlayText>
      </GradientBanner>

      <PlayCard variant="surface" shadow="md" padding={20}>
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
          placeholder="Enter your password"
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
          label="Log In"
          onPress={handleLogin}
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
          New to PlayPath?
        </PlayText>
        <Pressable onPress={() => navigation.replace('Register')}>
          <PlayText variant="bodyStrong" tone="primary">
            Create an account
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
