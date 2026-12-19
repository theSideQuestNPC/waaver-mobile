/**
 * Material 3 Expressive Button Component
 * 
 * Supports Material 3 button variants:
 * - filled (primary action)
 * - tonal (secondary action)
 * - outlined (tertiary action)
 * - text (low emphasis)
 * - elevated (for FABs)
 */

import React from 'react';
import { Pressable, ViewStyle, TextStyle, View, Text, ActivityIndicator } from 'react-native';
import { useThemeM3 } from '../../hooks/useThemeM3';
import { M3Touch } from '../../constants/layoutM3';

export type M3ButtonVariant = 'filled' | 'tonal' | 'outlined' | 'text' | 'elevated';

interface M3ButtonProps {
  children: string;
  variant?: M3ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

export function M3Button({
  children,
  variant = 'filled',
  disabled = false,
  loading = false,
  onPress,
  style,
  textStyle,
  icon,
  iconPosition = 'left',
}: M3ButtonProps) {
  const { colors, typography, getShapeStyle, reducedMotion } = useThemeM3();
  
  const shapeStyle = getShapeStyle('button');
  
  const getButtonStyle = (): ViewStyle => {
    const base: ViewStyle = {
      minHeight: M3Touch.min,
      paddingHorizontal: 24,
      paddingVertical: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      ...shapeStyle,
    };
    
    switch (variant) {
      case 'filled':
        return {
          ...base,
          backgroundColor: disabled ? colors.onSurface : colors.primary,
        };
      case 'tonal':
        return {
          ...base,
          backgroundColor: disabled ? colors.onSurface : colors.secondaryContainer,
        };
      case 'outlined':
        return {
          ...base,
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: disabled ? colors.onSurface : colors.outline,
        };
      case 'text':
        return {
          ...base,
          backgroundColor: 'transparent',
          paddingHorizontal: 12,
        };
      case 'elevated':
        return {
          ...base,
          backgroundColor: disabled ? colors.onSurface : colors.primaryContainer,
          // Flat surfaces only: separation comes from the tonal fill, not a shadow.
          borderWidth: 1,
          borderColor: colors.outlineVariant,
        };
      default:
        return base;
    }
  };
  
  const getTextColor = (): string => {
    switch (variant) {
      case 'filled':
        return disabled ? colors.onSurface : colors.onPrimary;
      case 'tonal':
        return disabled ? colors.onSurface : colors.onSecondaryContainer;
      case 'outlined':
      case 'text':
        return disabled ? colors.onSurface : colors.primary;
      case 'elevated':
        return disabled ? colors.onSurface : colors.onPrimaryContainer;
      default:
        return colors.primary;
    }
  };
  
  const getTextStyle = (): TextStyle => ({
    ...typography.bodyStrong,
    fontSize: typography.size.base,
    color: getTextColor(),
    ...textStyle,
  });
  
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        getButtonStyle(),
        style,
        pressed && { opacity: 0.8 },
      ]}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size={20} />
      ) : (
        <>
          {icon && iconPosition === 'left' && icon}
          <Text style={getTextStyle()}>{children}</Text>
          {icon && iconPosition === 'right' && icon}
        </>
      )}
    </Pressable>
  );
}
