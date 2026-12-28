/**
 * PlayPath Pastel Palette
 * Core brand tones: Lavender, Mint, Peach, Sky Blue, and Cream.
 */
export const playPathPalette = {
  // Brand core
  lavender: '#B8A9E8',
  lavenderDeep: '#6B57B8',
  lavenderSoft: '#F1EEFC',

  mint: '#9BE0C8',
  mintDeep: '#2C8A6E',
  mintSoft: '#E8F8F2',

  peach: '#FFC4A3',
  peachDeep: '#C96A3B',
  peachSoft: '#FFF1E8',

  skyBlue: '#A6D8FA',
  skyBlueDeep: '#2B79B8',
  skyBlueSoft: '#EAF5FE',

  cream: '#FFF9F0',
  creamWarm: '#FDF3E3',
  creamDeep: '#F2E5CF',

  // Neutrals
  white: '#FFFFFF',
  ink: '#262235',
  inkMuted: '#665F7A',
  inkSubtle: '#8D86A0',
  darkBg: '#171521',
  darkSurface: '#221F30',
  darkSurfaceAlt: '#2D2940',
  darkBorder: '#3C3654',
} as const;

export interface ColorPalette {
  background: string;
  surface: string;
  surfaceAlt: string;
  cream: string;
  lavender: string;
  lavenderSoft: string;
  mint: string;
  mintSoft: string;
  peach: string;
  peachSoft: string;
  skyBlue: string;
  skyBlueSoft: string;
  primary: string;
  primaryDeep: string;
  primarySoft: string;
  secondary: string;
  accent: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  onPrimary: string;
  border: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
}

export const lightColors: ColorPalette = {
  background: playPathPalette.cream,
  surface: playPathPalette.white,
  surfaceAlt: playPathPalette.creamWarm,
  cream: playPathPalette.creamWarm,
  lavender: playPathPalette.lavender,
  lavenderSoft: playPathPalette.lavenderSoft,
  mint: playPathPalette.mint,
  mintSoft: playPathPalette.mintSoft,
  peach: playPathPalette.peach,
  peachSoft: playPathPalette.peachSoft,
  skyBlue: playPathPalette.skyBlue,
  skyBlueSoft: playPathPalette.skyBlueSoft,
  primary: playPathPalette.lavenderDeep,
  primaryDeep: '#54429B',
  primarySoft: playPathPalette.lavenderSoft,
  secondary: playPathPalette.mintDeep,
  accent: playPathPalette.peachDeep,
  text: playPathPalette.ink,
  textMuted: playPathPalette.inkMuted,
  textSubtle: playPathPalette.inkSubtle,
  onPrimary: '#FFFFFF',
  border: playPathPalette.creamDeep,
  success: playPathPalette.mintDeep,
  successSoft: playPathPalette.mintSoft,
  warning: playPathPalette.peachDeep,
  warningSoft: playPathPalette.peachSoft,
  danger: '#C94A5A',
  dangerSoft: '#FDECEF',
};

export const darkColors: ColorPalette = {
  background: playPathPalette.darkBg,
  surface: playPathPalette.darkSurface,
  surfaceAlt: playPathPalette.darkSurfaceAlt,
  cream: '#2A2538',
  lavender: '#C7BAFA',
  lavenderSoft: '#302A4B',
  mint: '#8CD9BE',
  mintSoft: '#1E3A33',
  peach: '#FFB894',
  peachSoft: '#3E2B24',
  skyBlue: '#94CEFA',
  skyBlueSoft: '#1F3347',
  primary: '#B8A9E8',
  primaryDeep: '#D1C7F5',
  primarySoft: '#302A4B',
  secondary: '#8CD9BE',
  accent: '#FFB894',
  text: '#F7F3FB',
  textMuted: '#BEB7D0',
  textSubtle: '#918AA6',
  onPrimary: '#1A1529',
  border: playPathPalette.darkBorder,
  success: '#7AD4B4',
  successSoft: '#1E3A33',
  warning: '#FFB894',
  warningSoft: '#3E2B24',
  danger: '#F28B96',
  dangerSoft: '#422329',
};
