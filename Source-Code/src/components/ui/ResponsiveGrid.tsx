import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useResponsive } from '../../theme';

interface ResponsiveGridProps {
  children: React.ReactNode;
  gap?: number;
  maxColumns?: 1 | 2 | 3;
  style?: ViewStyle;
}

/**
 * Responsive multi-column flex grid for Phone (1 col), Tablet (2 cols), and Web (up to 3 cols).
 */
export function ResponsiveGrid({
  children,
  gap = 12,
  maxColumns = 2,
  style,
}: ResponsiveGridProps) {
  const { columns } = useResponsive();
  const effectiveCols = Math.min(columns, maxColumns);
  const items = React.Children.toArray(children);

  if (effectiveCols === 1) {
    return <View style={[styles.stack, { gap }, style]}>{items}</View>;
  }

  const widthPercent = `${Math.floor((100 / effectiveCols) * 100) / 100}%` as `${number}%`;

  return (
    <View style={[styles.row, { marginHorizontal: -gap / 2 }, style]}>
      {items.map((child, idx) => (
        <View
          key={idx}
          style={{
            width: widthPercent,
            paddingHorizontal: gap / 2,
            marginBottom: gap,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { width: '100%' },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
});
