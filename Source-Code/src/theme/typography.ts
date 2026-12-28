import { TextStyle } from 'react-native';

export const typography: Record<
  'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'label',
  TextStyle
> = {
  title: { fontSize: 24, fontWeight: '700', lineHeight: 30 },
  heading: { fontSize: 18, fontWeight: '700', lineHeight: 24 },
  subheading: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  body: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400', lineHeight: 16 },
  label: { fontSize: 12, fontWeight: '600', lineHeight: 16 },
};
