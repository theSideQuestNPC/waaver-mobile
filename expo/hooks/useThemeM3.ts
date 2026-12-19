/**
 * Material 3 Expressive Theme Hook for Waaver
 *
 * Provides convenient access to theme values from the ThemeM3Provider
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useThemeM3 as useThemeM3Context } from '../context/ThemeM3Provider';
import { M3ShapeUsage, getShapeStyle } from '../constants/shapesM3';
import { getMotionPattern, getSpringConfig } from '../constants/motionM3';

/** True while the OS "reduce motion" accessibility setting is on. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (mounted) setReduced(v);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/** Hook to access Material 3 Expressive theme values */
export function useThemeM3() {
  const theme = useThemeM3Context();
  const reducedMotion = useReducedMotion();

  return {
    ...theme,
    getShapeStyle: (component: keyof typeof M3ShapeUsage) => getShapeStyle(component),
    getMotionPattern: (pattern: keyof typeof import('../constants/motionM3').M3MotionPattern) => {
      const { M3MotionPattern } = require('../constants/motionM3');
      return getMotionPattern(pattern, reducedMotion);
    },
    getSpringConfig: (config: keyof typeof import('../constants/motionM3').M3Spring) => {
      const { M3Spring } = require('../constants/motionM3');
      return getSpringConfig(config, reducedMotion);
    },
    reducedMotion,
  };
}

/** Hook to get just the colors (convenience) */
export function useM3Colors() {
  const { colors } = useThemeM3();
  return colors;
}

/** Hook to get just the shapes (convenience) */
export function useM3Shapes() {
  const { shapes } = useThemeM3();
  return shapes;
}

/** Hook to get motion with reduced motion consideration (convenience) */
export function useM3Motion() {
  const { motion, getMotionPattern, getSpringConfig, reducedMotion } = useThemeM3();
  return {
    ...motion,
    getMotionPattern,
    getSpringConfig,
    reducedMotion,
  };
}

/** Hook to get spacing and layout (convenience) */
export function useM3Layout() {
  const { spacing, layout, windowSize } = useThemeM3();
  return {
    spacing,
    layout,
    windowSize,
  };
}
