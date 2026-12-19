import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, alpha, radius, spacing, type, touch } from '../../constants/theme';
import { M3Radius } from '../../constants/shapesM3';
import { PressableScale } from './PressableScale';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  count?: number;
  disabled?: boolean;
  testID?: string;
  /** `radio` for a single-choice group: reports a checked state. Default `button`. */
  role?: 'button' | 'radio';
}

export function Chip({ label, selected = false, onPress, count, disabled = false, testID, role = 'button' }: ChipProps) {
  const { colors, expressive } = useTheme();
  const styles = useMemo(() => makeStyles(colors, expressive), [colors, expressive]);
  const hasCount = typeof count === 'number';
  return (
    <PressableScale
      onPress={onPress}
      haptic="select"
      disabled={disabled}
      testID={testID}
      accessibilityRole={role}
      accessibilityLabel={hasCount ? `${label}, ${count}` : label}
      accessibilityState={role === 'radio' ? { checked: selected, disabled } : { selected, disabled }}
      style={(pressed) => [
        styles.chip,
        selected ? styles.selected : pressed ? styles.pressed : styles.idle,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.label, { color: selected ? colors.accentText : colors.text }]}>
        {label}
      </Text>
      {hasCount ? (
        <View style={[styles.count, selected && styles.countSelected]}>
          <Text style={[styles.countText, { color: selected ? colors.accentText : colors.textMuted }]}>{count}</Text>
        </View>
      ) : null}
    </PressableScale>
  );
}

const makeStyles = (c: ThemeColors, expressive: boolean) =>
  StyleSheet.create({
    chip: {
      minHeight: touch.min,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xs,
      borderRadius: expressive ? M3Radius.full : radius.pill,
      borderWidth: expressive ? 0 : 1,
    },
    idle: { backgroundColor: expressive ? c.surfaceRaised : c.surface, borderColor: c.border },
    pressed: { backgroundColor: c.surfaceRaised, borderColor: c.border },
    selected: {
      backgroundColor: alpha(c.accent, expressive ? 0.22 : 0.15),
      borderColor: expressive ? 'transparent' : c.accent,
    },
    disabled: { opacity: 0.4 },
    label: { ...type.bodyStrong, fontSize: type.size.md, flexShrink: 1 },
    count: {
      minWidth: 20,
      minHeight: 20, // grows with the text at a large font scale, so the number is never clipped
      paddingHorizontal: 5, // design-exception: small chip tuned to its 20 dp minimum; side padding 5
      borderRadius: expressive ? M3Radius.full : 4, // design-exception: Classic count radius 4 sits under half its height
      backgroundColor: c.surfaceRaised,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countSelected: { backgroundColor: alpha(c.accent, 0.2) },
    countText: { ...type.mono, fontSize: type.size.xs },
  });
