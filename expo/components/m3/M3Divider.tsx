/**
 * Material 3 Expressive Divider Component
 * 
 * Horizontal and vertical dividers
 */

import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';

export type M3DividerOrientation = 'horizontal' | 'vertical';

interface M3DividerProps {
  orientation?: M3DividerOrientation;
  style?: ViewStyle;
  thickness?: number;
}

export function M3Divider({ orientation = 'horizontal', style, thickness = 1 }: M3DividerProps) {
  const { colors } = useThemeM3();
  
  return (
    <View
      style={[
        {
          backgroundColor: colors.outlineVariant,
        },
        orientation === 'horizontal' ? { height: thickness, width: '100%' } : { width: thickness, height: '100%' },
        style,
      ]}
    />
  );
}
