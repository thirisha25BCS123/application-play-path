export const spacing = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const breakpoints = {
  compact: 420,
  tablet: 768,
  desktop: 1024,
} as const;

export const layout = {
  maxContentWidth: 960,
  minTouchTarget: 44,
} as const;
