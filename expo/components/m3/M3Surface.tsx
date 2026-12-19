/**
 * Material 3 Expressive Surface Container Component
 * 
 * Provides Material 3 surface container levels:
 * - surfaceContainerLow
 * - surfaceContainer
 * - surfaceContainerHigh
 * - surfaceContainerHighest
 */

import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';

export type M3SurfaceLevel = 'low' | 'medium' | 'high' | 'highest';

interface M3SurfaceProps {
  children: React.ReactNode;
  level?: M3SurfaceLevel;
  style?: ViewStyle;
}

export function M3Surface({ children, level = 'medium', style }: M3SurfaceProps) {
  const { colors } = useThemeM3();
  
  const getBackgroundColor = (): string => {
    switch (level) {
      case 'low':
        return colors.surfaceContainerLow;
      case 'medium':
        return colors.surfaceContainer;
      case 'high':
        return colors.surfaceContainerHigh;
      case 'highest':
        return colors.surfaceContainerHighest;
      default:
        return colors.surfaceContainer;
    }
  };
  
  return (
    <View style={[{ backgroundColor: getBackgroundColor() }, style]}>
      {children}
    </View>
  );
}
