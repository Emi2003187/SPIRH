import { Platform } from 'react-native';

export const colors = {
  brand: '#24566A',
  accent: '#168AAD',
  accentSoft: '#E5F3F6',
  teal: '#477F89',
  background: '#F5F8FA',
  surface: '#FFFFFF',
  text: '#153243',
  muted: '#61727B',
  border: '#D8E2E6',
  success: '#168A65',
  warning: '#C77900',
  danger: '#C74444',
  white: '#FFFFFF',
  shadow: Platform.select({ ios: 'rgba(21, 50, 67, 0.12)', android: '#DCE4E8', default: '#DCE4E8' }),
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  full: 999,
} as const;

export const typography = {
  largeTitle: { fontSize: 32, fontWeight: '700' as const, color: colors.text },
  title: { fontSize: 24, fontWeight: '700' as const, color: colors.text },
  headline: { fontSize: 18, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 16, fontWeight: '400' as const, color: colors.text },
  subhead: { fontSize: 14, fontWeight: '400' as const, color: colors.muted },
  caption: { fontSize: 12, fontWeight: '600' as const, color: colors.muted },
};
