export interface ColorPalette {
  background: string;
  surface: string;
  surfaceAlt: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  dangerSoft: string;
}

export const lightColors: ColorPalette = {
  background: '#F6F9F8',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF3F1',
  primary: '#2E7D6B',
  primarySoft: '#DCEFE9',
  secondary: '#3B6FD8',
  text: '#162420',
  textMuted: '#5B6E68',
  border: '#D7E2DE',
  success: '#2E7D32',
  warning: '#D97706',
  danger: '#C62828',
  dangerSoft: '#FDECEC',
};

export const darkColors: ColorPalette = {
  background: '#0E1614',
  surface: '#16221F',
  surfaceAlt: '#1F2F2B',
  primary: '#5BC0A7',
  primarySoft: '#1E3A33',
  secondary: '#7BA4F7',
  text: '#ECF4F1',
  textMuted: '#9FB3AC',
  border: '#2A3D37',
  success: '#66BB6A',
  warning: '#FBBF24',
  danger: '#F87171',
  dangerSoft: '#3B1E1E',
};
