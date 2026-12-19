/**
 * Material 3 Expressive Chip Component
 * 
 * Supports Material 3 chip variants:
 * - filled (selected state)
 * - outlined (unselected state)
 * - tonal (secondary state)
 */

import React from 'react';
import { View, Text, ViewStyle, TextStyle, Pressable } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';
import { M3Touch } from '../../constants/layoutM3';

export type M3ChipVariant = 'filled' | 'outlined' | 'tonal';

interface M3ChipProps {
  label: string;
  selected?: boolean;
  variant?: M3ChipVariant;
  onPress?: () => void;
  onClose?: () => void;
  style?: ViewStyle;
}

export function M3Chip({
  label,
  selected = false,
  variant = 'outlined',
  onPress,
  onClose,
  style,
}: M3ChipProps) {
  const { colors, typography, getShapeStyle } = useThemeM3();
  
  const shapeStyle = getShapeStyle('chip');
  
  const getChipStyle = (): ViewStyle => {
    const base: ViewStyle = {
      minHeight: M3Touch.min,
      paddingHorizontal: 16,
      paddingVertical: 6,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      ...shapeStyle,
    };
    
    if (selected) {
      return {
        ...base,
        backgroundColor: colors.secondaryContainer,
      };
    }
    
    switch (variant) {
      case 'filled':
        return {
          ...base,
          backgroundColor: colors.surfaceVariant,
        };
      case 'tonal':
        return {
          ...base,
          backgroundColor: colors.surface,
        };
      case 'outlined':
      default:
        return {
          ...base,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: colors.outline,
        };
    }
  };
  
  const getLabelStyle = (): TextStyle => {
    const base: TextStyle = { ...typography.bodyStrong, fontSize: typography.size.base };
    if (selected) {
      return {
        ...base,
        color: colors.onSecondaryContainer,
      };
    }
    return {
      ...base,
      color: colors.onSurfaceVariant,
    };
  };
  
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [getChipStyle(), style, pressed && { opacity: 0.8 }]}
    >
      <Text style={getLabelStyle()}>{label}</Text>
      {onClose && (
        <Text
          style={[
            getLabelStyle(),
            {
              lineHeight: 18,
              fontSize: 18, // design-exception: dismiss glyph sized to the 24 dp chip
            },
          ]}
          onPress={onClose}
        >
          ×
        </Text>
      )}
    </Pressable>
  );
}
