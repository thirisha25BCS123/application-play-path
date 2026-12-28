import React from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import { TypographyVariant, useTheme } from '../../theme';

export type PlayTextTone =
  | 'default'
  | 'muted'
  | 'subtle'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'onPrimary';

interface PlayTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: PlayTextTone;
  color?: string;
  align?: TextStyle['textAlign'];
}

export function PlayText({
  variant = 'body',
  tone = 'default',
  color,
  align,
  style,
  children,
  ...rest
}: PlayTextProps) {
  const theme = useTheme();

  const resolvedColor =
    color ??
    {
      default: theme.colors.text,
      muted: theme.colors.textMuted,
      subtle: theme.colors.textSubtle,
      primary: theme.colors.primary,
      success: theme.colors.success,
      warning: theme.colors.warning,
      danger: theme.colors.danger,
      onPrimary: theme.colors.onPrimary,
    }[tone];

  return (
    <Text
      style={[
        theme.typography[variant],
        { color: resolvedColor, textAlign: align },
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
