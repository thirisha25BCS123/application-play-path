import { TextStyle } from 'react-native';

export type TypographyVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'label'
  | 'overline';

export const typography: Record<TypographyVariant, TextStyle> = {
  display: {
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 30,
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 25,
    letterSpacing: -0.2,
  },
  subheading: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 21,
  },
  bodyStrong: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 21,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 17,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  overline: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
};
