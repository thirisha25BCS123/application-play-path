import { useWindowDimensions } from 'react-native';
import { breakpoints, layout } from './spacing';

export interface ResponsiveInfo {
  width: number;
  height: number;
  isCompact: boolean;
  isPhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  columns: 1 | 2 | 3;
  horizontalPadding: number;
  contentMaxWidth: number;
}

export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  const isCompact = width < breakpoints.compact;
  const isDesktop = width >= breakpoints.desktop;
  const isTablet = width >= breakpoints.tablet && !isDesktop;
  const isPhone = width < breakpoints.tablet;

  const columns: 1 | 2 | 3 = isDesktop ? 3 : isTablet ? 2 : 1;
  const horizontalPadding = isDesktop ? 32 : isTablet ? 24 : 16;

  return {
    width,
    height,
    isCompact,
    isPhone,
    isTablet,
    isDesktop,
    columns,
    horizontalPadding,
    contentMaxWidth: layout.maxContentWidth,
  };
}
