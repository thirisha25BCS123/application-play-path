import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GradientName, useTheme } from '../../theme';

export type PlayButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'outline'
  | 'ghost'
  | 'gradient';

export type PlayButtonSize = 'sm' | 'md' | 'lg';

interface PlayButtonProps {
  label: string;
  onPress: () => void;
  variant?: PlayButtonVariant;
  size?: PlayButtonSize;
  gradient?: GradientName;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const SIZE_STYLES: Record<PlayButtonSize, { height: number; px: number; font: number; icon: number }> = {
  sm: { height: 36, px: 14, font: 12, icon: 16 },
  md: { height: 46, px: 18, font: 14, icon: 18 },
  lg: { height: 54, px: 24, font: 15, icon: 20 },
};

export function PlayButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  gradient = 'hero',
  leftIcon,
  rightIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}: PlayButtonProps) {
  const theme = useTheme();
  const dims = SIZE_STYLES[size];
  const isInactive = disabled || loading;

  const fgColor =
    variant === 'primary' || variant === 'gradient'
      ? theme.colors.onPrimary
      : variant === 'secondary'
      ? theme.palette.white
      : variant === 'soft'
      ? theme.colors.primary
      : theme.colors.text;

  const bgStyle: ViewStyle =
    variant === 'primary'
      ? { backgroundColor: theme.colors.primary, ...theme.shadows.glow }
      : variant === 'secondary'
      ? { backgroundColor: theme.colors.secondary, ...theme.shadows.sm }
      : variant === 'soft'
      ? { backgroundColor: theme.colors.primarySoft }
      : variant === 'outline'
      ? {
          backgroundColor: theme.colors.surface,
          borderWidth: 1.5,
          borderColor: theme.colors.border,
        }
      : { backgroundColor: 'transparent' };

  const content = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator size="small" color={fgColor} />
      ) : (
        <>
          {leftIcon ? (
            <Ionicons name={leftIcon} size={dims.icon} color={fgColor} />
          ) : null}
          <Text
            style={[
              styles.label,
              { color: fgColor, fontSize: dims.font },
            ]}
          >
            {label}
          </Text>
          {rightIcon ? (
            <Ionicons name={rightIcon} size={dims.icon} color={fgColor} />
          ) : null}
        </>
      )}
    </View>
  );

  if (variant === 'gradient') {
    const preset = theme.gradients[gradient];
    return (
      <Pressable
        onPress={onPress}
        disabled={isInactive}
        style={({ pressed }) => [
          fullWidth && styles.fullWidth,
          { opacity: isInactive ? 0.55 : pressed ? 0.88 : 1 },
          theme.shadows.md,
          style,
        ]}
      >
        <LinearGradient
          colors={preset.colors}
          start={preset.start}
          end={preset.end}
          style={[
            styles.base,
            {
              height: dims.height,
              paddingHorizontal: dims.px,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          {content}
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      style={({ pressed }) => [
        styles.base,
        bgStyle,
        fullWidth && styles.fullWidth,
        {
          height: dims.height,
          paddingHorizontal: dims.px,
          borderRadius: theme.radius.pill,
          opacity: isInactive ? 0.55 : pressed ? 0.88 : 1,
        },
        style,
      ]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  fullWidth: {
    width: '100%',
  },
});
