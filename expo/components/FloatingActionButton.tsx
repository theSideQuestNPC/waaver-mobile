import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { M3Radius } from '../constants/shapesM3';
import { ThemeColors, radius, spacing } from '../constants/theme';
import { PixelIcon } from './PixelIcon';
import { WaaverIcon } from './WaaverIcon';
import { PressableScale } from './ui';

export interface FloatingActionButtonProps {
  onPress: () => void;
  accessibilityLabel?: string;
  buttonRef?: React.Ref<any>;
}

export function FloatingActionButton({ onPress, accessibilityLabel = 'Add a link or torrent', buttonRef }: FloatingActionButtonProps) {
  const { colors, expressive } = useTheme();
  const styles = useMemo(() => makeStyles(colors, expressive), [colors, expressive]);
  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <PressableScale pressableRef={buttonRef} onPress={onPress} haptic="tap" accessibilityRole="button" accessibilityLabel={accessibilityLabel} style={styles.fab}>
        {expressive ? <WaaverIcon name="plus" size={32} color={colors.onAccent} /> : <PixelIcon name="plus" size={24} color={colors.onAccent} />}
      </PressableScale>
    </View>
  );
}

const makeStyles = (c: ThemeColors, expressive: boolean) =>
  StyleSheet.create({
    anchor: { position: 'absolute', right: spacing.lg, bottom: spacing.lg },
    fab: {
      width: expressive ? 72 : 56,
      height: expressive ? 72 : 56,
      borderRadius: expressive ? M3Radius.softBurst8 : radius.lg,
      backgroundColor: c.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
