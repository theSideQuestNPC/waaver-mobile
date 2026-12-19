/**
 * Material 3 Expressive Card Component
 * 
 * Supports Material 3 card variants:
 * - filled (elevated with background)
 * - outlined (border only)
 * - tonal (subtle background)
 */

import React from 'react';
import { View, ViewStyle, Pressable } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';

export type M3CardVariant = 'filled' | 'outlined' | 'tonal';

interface M3CardProps {
  children: React.ReactNode;
  variant?: M3CardVariant;
  onPress?: () => void;
  style?: ViewStyle;
  elevated?: boolean;
}

export function M3Card({
  children,
  variant = 'filled',
  onPress,
  style,
  elevated = false,
}: M3CardProps) {
  const { colors, getShapeStyle } = useThemeM3();
  
  const shapeStyle = getShapeStyle('card');
  
  const getCardStyle = (): ViewStyle => {
    const base: ViewStyle = {
      padding: 16,
      ...shapeStyle,
    };
    
    switch (variant) {
      case 'filled':
        return {
          ...base,
          backgroundColor: colors.surface,
        };
      case 'outlined':
        return {
          ...base,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.outline,
        };
      case 'tonal':
        return {
          ...base,
          backgroundColor: colors.surfaceVariant,
        };
      default:
        return base;
    }
  };
  
  // `elevated` is kept for API compatibility; Waaver's flat-surface rule means it only
  // strengthens the tonal fill instead of adding a shadow.
  const cardStyle: ViewStyle = {
    ...getCardStyle(),
    ...(elevated ? { backgroundColor: colors.surfaceContainerHigh } : null),
    ...style,
  };
  
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [cardStyle, pressed && { opacity: 0.8 }]}>
        {children}
      </Pressable>
    );
  }
  
  return <View style={cardStyle}>{children}</View>;
}
