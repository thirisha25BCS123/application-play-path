import {
  ColorPalette,
  darkColors,
  lightColors,
  playPathPalette,
} from './colors';
import { darkGradients, GradientName, GradientPreset, lightGradients } from './gradients';
import { shadows } from './shadows';
import { breakpoints, layout, radius, spacing } from './spacing';
import { typography } from './typography';

export interface AppTheme {
  isDark: boolean;
  palette: typeof playPathPalette;
  colors: ColorPalette;
  spacing: typeof spacing;
  radius: typeof radius;
  breakpoints: typeof breakpoints;
  layout: typeof layout;
  typography: typeof typography;
  shadows: typeof shadows;
  gradients: Record<GradientName, GradientPreset>;
}

export const lightTheme: AppTheme = {
  isDark: false,
  palette: playPathPalette,
  colors: lightColors,
  spacing,
  radius,
  breakpoints,
  layout,
  typography,
  shadows,
  gradients: lightGradients,
};

export const darkTheme: AppTheme = {
  isDark: true,
  palette: playPathPalette,
  colors: darkColors,
  spacing,
  radius,
  breakpoints,
  layout,
  typography,
  shadows,
  gradients: darkGradients,
};
