import { Platform, ViewStyle } from 'react-native';

export type ShadowLevel = 'none' | 'sm' | 'md' | 'lg' | 'glow';

function makeShadow(
  offsetY: number,
  blur: number,
  opacity: number,
  elevation: number,
  color = '#262235'
): ViewStyle {
  if (Platform.OS === 'android') {
    return { elevation };
  }
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: offsetY },
    shadowOpacity: opacity,
    shadowRadius: blur,
  };
}

export const shadows: Record<ShadowLevel, ViewStyle> = {
  none: {},
  sm: makeShadow(2, 6, 0.06, 2),
  md: makeShadow(6, 14, 0.09, 4),
  lg: makeShadow(10, 24, 0.12, 8),
  glow: makeShadow(6, 16, 0.22, 6, '#6B57B8'),
};
