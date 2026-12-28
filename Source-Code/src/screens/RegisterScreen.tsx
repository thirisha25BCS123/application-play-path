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
  signUpWithEmail,
  validateEmail,
  validatePassword,
} from '../services/backend/authService';
import { useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

export function RegisterScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { completeOnboarding } = usePlayPath();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    const nextNameError = !name.trim() ? 'Parent or caregiver name is required.' : null;
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);
    const nextConfirmError =
      confirmPassword !== password ? 'Passwords do not match.' : null;

    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setConfirmError(nextConfirmError);
    setFormError(null);
    setSuccessMessage(null);

    if (
      nextNameError ||
      nextEmailError ||
      nextPasswordError ||
      nextConfirmError
    ) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUpWithEmail(name, email, password);
      if (!result.ok) {
        setFormError(result.message ?? 'Registration failed. Please try again.');
        return;
      }

      if (result.requiresEmailVerification) {
        setSuccessMessage(
          result.message ?? 'Account created! Please verify your email.'
        );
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
          error={nameError}
          onChangeText={(text) => {
            setName(text);
            if (nameError) setNameError(null);
          }}
        />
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
          placeholder="At least 6 characters"
          secureTextEntry={!showPassword}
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
        <PlayInput
          label="Confirm Password"
          placeholder="Re-enter your password"
          secureTextEntry={!showConfirmPassword}
          leftIcon="shield-checkmark-outline"
          rightIcon={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
          rightIconAccessibilityLabel={
            showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
          }
          onRightIconPress={() => setShowConfirmPassword((prev) => !prev)}
          value={confirmPassword}
          error={confirmError}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (confirmError) setConfirmError(null);
          }}
        />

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

        {successMessage ? (
          <View
            style={[
              styles.alertBox,
              {
                backgroundColor: theme.colors.successSoft,
                borderRadius: theme.radius.sm,
              },
            ]}
          >
            <PlayText variant="caption" tone="success">
              {successMessage}
            </PlayText>
          </View>
        ) : null}

        <PlayButton
          label="Create Account"
          onPress={() => void handleRegister()}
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
