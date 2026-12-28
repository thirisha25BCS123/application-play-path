import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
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
import {
  sendPasswordReset,
  validateEmail,
} from '../services/backend/authService';
import { useTheme } from '../theme';
import { RootStackParamList } from '../navigation/types';

export function ForgotPasswordScreen() {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'ForgotPassword'>>();

  const [email, setEmail] = useState(route.params?.initialEmail ?? '');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReset = async () => {
    const nextEmailError = validateEmail(email);
    setEmailError(nextEmailError);
    setFormError(null);
    setSuccessMessage(null);

    if (nextEmailError) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await sendPasswordReset(email);
      if (!result.ok) {
        setFormError(result.message ?? 'Could not send reset email.');
        return;
      }
      setSuccessMessage(
        result.message ?? 'Password reset link sent to your email.'
      );
    } catch {
      setFormError('Network error while contacting Supabase Auth.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <GradientBanner gradient="skyGlow" padding={22}>
        <PlayIcon name="key-outline" tone="cream" size="md" />
        <PlayText variant="title">Reset password</PlayText>
        <PlayText variant="body" tone="muted">
          Enter the email linked to your PlayPath account and we’ll send a reset link.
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
          label="Send Reset Link"
          onPress={() => void handleReset()}
          variant="gradient"
          gradient="hero"
          size="lg"
          loading={isSubmitting}
          fullWidth
        />
      </PlayCard>

      <View style={styles.switchRow}>
        <Pressable onPress={() => navigation.goBack()}>
          <PlayText variant="bodyStrong" tone="primary">
            Back to Log In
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
    paddingVertical: 8,
  },
});
