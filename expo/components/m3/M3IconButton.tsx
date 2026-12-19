/**
 * Material 3 Expressive Icon Button Component
 * 
 * IconButton with Material 3 styling
 */

import React from 'react';
import { Pressable, ViewStyle, ActivityIndicator } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';
import { M3Touch } from '../../constants/layoutM3';

interface M3IconButtonProps {
  icon: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  size?: number;
}

export function M3IconButton({
  icon,
  onPress,
  disabled = false,
  loading = false,
  style,
  size = 48,
}: M3IconButtonProps) {
  const { colors } = useThemeM3();
  
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: pressed ? colors.surfaceVariant : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator size={size * 0.5} color={colors.primary} />
      ) : (
        icon
      )}
    </Pressable>
  );
}
