import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { M3Radius } from '../../constants/shapesM3';

import { ThemeColors, radius, touch } from '../../constants/theme';
import { PixelIcon } from '../PixelIcon';
import { PressableScale } from '../ui';

export interface CheckboxProps {
  /** `'mixed'` is the dash: some of what the box stands for is ticked (a folder with part of its files ticked). */
  checked: boolean | 'mixed';
  onChange: (next: boolean) => void;
  accessibilityLabel: string;
  disabled?: boolean;
}

/**
 * 44x44 touch target around a 20 px box. Checked state shows a check glyph, not color alone; the mixed state shows a dash.
 * Pressing a mixed box ticks it.
 */
export function Checkbox({ checked, onChange, accessibilityLabel, disabled = false }: CheckboxProps) {
  const { colors, expressive } = useTheme();
  const styles = useMemo(() => makeStyles(colors, expressive), [colors, expressive]);
  return (
    <PressableScale
      onPress={() => onChange(checked !== true)}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: checked === 'mixed' ? 'mixed' : checked, disabled }}
      style={styles.target}
    >
      <View style={[styles.box, checked !== false && styles.boxOn, disabled && styles.boxOff]}>
        {checked === 'mixed' ? <PixelIcon name="minus" size={16} color={colors.onAccent} /> : checked ? <PixelIcon name="check" size={16} color={colors.onAccent} /> : null}
      </View>
    </PressableScale>
  );
}

const makeStyles = (c: ThemeColors, expressive: boolean) =>
  StyleSheet.create({
    target: { minWidth: touch.min, minHeight: touch.min, alignItems: 'center', justifyContent: 'center' },
    box: {
      width: 20,
      height: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: expressive ? M3Radius.small : radius.sm,
      borderWidth: 1,
      borderColor: c.borderStrong,
      backgroundColor: 'transparent',
    },
    boxOn: { backgroundColor: c.accent, borderColor: c.accent },
    boxOff: { opacity: 0.4 },
  });
