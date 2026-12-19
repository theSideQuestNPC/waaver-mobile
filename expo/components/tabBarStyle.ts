import { useMemo } from 'react';
import { useWindowDimensions, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { M3Navigation, M3WindowSize } from '../constants/layoutM3';
import { M3Radius } from '../constants/shapesM3';
import { spacing } from '../constants/theme';

export const TAB_BAR_HEIGHT = 64;

/** Shared responsive navigation style, so screens can hide and restore the dock or tablet rail. */
export function useTabBarStyle(tabletRail = false): ViewStyle {
  const { colors, expressive } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const rail = expressive && tabletRail && width >= M3WindowSize.medium;
  return useMemo(
    () => {
      if (rail) {
        return {
          width: M3Navigation.railExpanded.width,
          height: '100%',
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
          paddingHorizontal: M3Navigation.railExpanded.padding,
          backgroundColor: colors.surfaceRaised,
          borderRightWidth: 1,
          borderRightColor: colors.border,
          borderTopRightRadius: M3Radius.extraLarge,
          borderBottomRightRadius: M3Radius.extraLarge,
        };
      }

      return {
        // Classic retains its original edge-to-edge bar. Expressive uses a raised, inset dock.
        backgroundColor: expressive ? colors.surfaceRaised : colors.bg,
        borderTopWidth: 0,
        height: TAB_BAR_HEIGHT + insets.bottom,
        paddingBottom: insets.bottom,
        paddingTop: 0,
        ...(expressive
          ? {
              marginHorizontal: spacing.sm,
              marginBottom: spacing.xs,
              borderRadius: M3Radius.full,
              borderWidth: 1,
              borderColor: colors.border,
            }
          : null),
      };
    },
    [colors, expressive, insets.bottom, insets.top, rail],
  );
}
