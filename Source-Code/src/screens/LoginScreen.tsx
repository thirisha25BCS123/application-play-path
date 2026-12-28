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
import {
  isSupabaseAuthEnabled,
  signInWithEmail,
  validateEmail,
  validatePassword,
} from '../services/backend/authService';
import { useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

export function LoginScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { completeOnboarding } = usePlayPath();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError(null);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signInWithEmail(email, password);
      if (!result.ok) {
        setFormError(result.message ?? 'Unable to sign in. Please try again.');
        return;
      }
      completeOnboarding(result.email ?? email.trim().toLowerCase());
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch {
      setFormError('Network error while contacting Supabase Auth.');
    } finally {
      setIsSubmitting(false);
    }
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
          Log in to sync your child’s milestones and activities across devices.
        </PlayText>
      </GradientBanner>

      <PlayCard variant="surface" shadow="md" padding={20}>
        <PlayInput
          label="Email"
          placeholder="parent@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          leftIcon="mail-outline"
          value={email}
          error={emailError}
          onChangeText={(text) => {
            setEmail(text);
            if (emailError) setEmailError(null);
          }}
        />
        <PlayInput
          label="Password"
          placeholder="Enter your password"
          secureTextEntry={!showPassword}
          autoComplete="password"
          leftIcon="lock-closed-outline"
          rightIcon={showPassword ? 'eye-off-outline' : 'eye-outline'}
          rightIconAccessibilityLabel={
            showPassword ? 'Hide password' : 'Show password'
          }
          onRightIconPress={() => setShowPassword((prev) => !prev)}
          value={password}
          error={passwordError}
          onChangeText={(text) => {
            setPassword(text);
            if (passwordError) setPasswordError(null);
          }}
        />

        <View style={styles.forgotRow}>
          <Pressable
            onPress={() =>
              navigation.navigate('ForgotPassword', {
                initialEmail: email.trim() || undefined,
              })
            }
          >
            <PlayText variant="label" tone="primary">
              Forgot password?
            </PlayText>
          </Pressable>
        </View>

        {formError ? (
          <View
            style={[
              styles.alertBox,
              {
                backgroundColor: theme.colors.dangerSoft,
                borderRadius: theme.radius.sm,
              },
            ]}
          >
            <PlayText variant="caption" tone="danger">
              {formError}
            </PlayText>
          </View>
        ) : null}

        {!isSupabaseAuthEnabled() ? (
          <PlayText variant="caption" tone="muted">
            Offline-first mode active (Supabase keys not set in .env).
          </PlayText>
        ) : null}

        <PlayButton
          label="Log In"
          onPress={() => void handleLogin()}
          variant="gradient"
          gradient="hero"
          size="lg"
          loading={isSubmitting}
          fullWidth
        />

        <PlayButton
          label="Continue Offline as Guest"
          onPress={handleGuest}
          variant="outline"
          size="md"
          disabled={isSubmitting}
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
  forgotRow: {
    alignItems: 'flex-end',
  },
  alertBox: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
});
