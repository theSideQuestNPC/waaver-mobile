/**
 * Material 3 Expressive Badge Component
 * 
 * Small circular badge for status indicators
 */

import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';

interface M3BadgeProps {
  label?: string | number;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function M3Badge({ label, style, textStyle }: M3BadgeProps) {
  const { colors, typography } = useThemeM3();
  
  return (
    <View
      style={[
        {
          backgroundColor: colors.error,
          borderRadius: 999,
          minWidth: 16,
          height: 16,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 4,
        },
        style,
      ]}
    >
      {label && (
        <Text
          style={[
            {
              ...typography.bodyStrong,
              fontSize: 10, // design-exception: badge digit in a fixed 16 px badge
              lineHeight: 14,
              color: colors.onError,
            },
            textStyle,
          ]}
        >
          {label}
        </Text>
      )}
    </View>
  );
}
