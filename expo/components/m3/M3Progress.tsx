/**
 * Material 3 Expressive Progress Indicator Component
 * 
 * Circular and linear progress indicators
 */

import React from 'react';
import { View, ActivityIndicator, ViewStyle } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';

export type M3ProgressType = 'circular' | 'linear';

interface M3ProgressProps {
  type?: M3ProgressType;
  style?: ViewStyle;
  size?: number;
}

export function M3Progress({ type = 'circular', style, size = 24 }: M3ProgressProps) {
  const { colors } = useThemeM3();
  
  if (type === 'circular') {
    return (
      <ActivityIndicator
        size={size}
        color={colors.primary}
        style={style}
      />
    );
  }
  
  // Linear progress
  return (
    <View
      style={[
        {
          height: 4,
          backgroundColor: colors.surfaceVariant,
          borderRadius: 2,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <View
        style={{
          height: '100%',
          width: '30%',
          backgroundColor: colors.primary,
          borderRadius: 2,
        }}
      />
    </View>
  );
}
