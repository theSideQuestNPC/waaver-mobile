/**
 * Material 3 Expressive Motion Tokens for Waaver
 *
 * Defines spring-based animation configurations:
 * - Easing curves
 * - Duration tokens
 * - Expressive spring transitions
 * - Respect reduced-motion preference
 *
 * Easing values are plain numbers/beziers compatible with RN Animated and Reanimated.
 */

/** Motion duration tokens (Material 3) */
export const M3Duration = {
  // Fast transitions
  durationShort1: 50,
  durationShort2: 100,
  durationShort3: 150,
  durationShort4: 200,
  
  // Medium transitions
  durationMedium1: 250,
  durationMedium2: 300,
  durationMedium3: 350,
  durationMedium4: 400,
  
  // Long transitions
  durationLong1: 450,
  durationLong2: 500,
  durationLong3: 550,
  durationLong4: 600,
  
  // Extra long transitions
  durationExtraLong1: 700,
  durationExtraLong2: 800,
  durationExtraLong3: 900,
  durationExtraLong4: 1000,
} as const;

/** Easing curves (Material 3 standard) - cubic-bezier tuples usable with RN Animated/Reanimated */
export const M3Easing = {
  // Standard
  standard: [0.2, 0.0, 0, 1.0] as const,
  standardDecelerate: [0.0, 0.0, 0.2, 1.0] as const,
  standardAccelerate: [0.4, 0.0, 1, 1.0] as const,
  // Emphasized
  emphasized: [0.2, 0.0, 0, 1.0] as const,
  emphasizedDecelerate: [0.05, 0.7, 0.1, 1.0] as const,
  emphasizedAccelerate: [0.3, 0.0, 0.8, 0.15] as const,
  // Legacy
  legacy: [0.4, 0.0, 0.2, 1.0] as const,
  legacyAccelerate: [0.4, 0.0, 1, 1.0] as const,
  legacyDecelerate: [0.0, 0.0, 0.2, 1.0] as const,
  // Linear
  linear: [0, 0, 1, 1] as const,
} as const;

/** Spring physics configuration for Reanimated */
export interface SpringConfig {
  damping: number;
  stiffness: number;
  mass: number;
}

/** Standard spring configurations (Reanimated-compatible) */
export const M3Spring = {
  // Gentle spring (subtle animations)
  gentle: { damping: 0.8, stiffness: 100, mass: 1 },
  
  // Standard spring (default animations)
  standard: { damping: 0.7, stiffness: 150, mass: 1 },
  
  // Snappy spring (quick transitions)
  snappy: { damping: 0.6, stiffness: 200, mass: 1 },
  
  // Bouncy spring (expressive entrances)
  bouncy: { damping: 0.5, stiffness: 180, mass: 1 },
  
  // Heavy spring (slow, controlled animations)
  heavy: { damping: 0.9, stiffness: 80, mass: 1.5 },
} as const;

/** Motion patterns */
export const M3MotionPattern = {
  // Entrance animations
  fadeIn: {
    duration: M3Duration.durationMedium2,
    easing: M3Easing.standardDecelerate,
  },
  fadeInUp: {
    duration: M3Duration.durationMedium3,
    easing: M3Easing.emphasizedDecelerate,
  },
  scaleIn: {
    duration: M3Duration.durationMedium2,
    easing: M3Easing.emphasizedDecelerate,
  },
  
  // Exit animations
  fadeOut: {
    duration: M3Duration.durationShort4,
    easing: M3Easing.standardAccelerate,
  },
  fadeOutDown: {
    duration: M3Duration.durationMedium1,
    easing: M3Easing.emphasizedAccelerate,
  },
  scaleOut: {
    duration: M3Duration.durationShort4,
    easing: M3Easing.emphasizedAccelerate,
  },
  
  // Shared element transitions
  sharedAxis: {
    duration: M3Duration.durationMedium2,
    easing: M3Easing.standard,
  },
  sharedAxisZ: {
    duration: M3Duration.durationMedium3,
    easing: M3Easing.emphasized,
  },
  
  // Navigation transitions
  navigation: {
    duration: M3Duration.durationMedium2,
    easing: M3Easing.standard,
  },
  
  // State changes
  stateChange: {
    duration: M3Duration.durationShort3,
    easing: M3Easing.emphasized,
  },
  
  // Press feedback
  press: {
    duration: M3Duration.durationShort1,
    easing: M3Easing.standardAccelerate,
  },
  
  // Wave animation (for download progress)
  wave: {
    duration: 2000,
    easing: M3Easing.linear,
  },
} as const;

/** Reduced motion alternative durations */
export const M3ReducedMotionDuration: Record<string, number> = {
  ...M3Duration,
  durationShort1: 0,
  durationShort2: 0,
  durationShort3: 0,
  durationShort4: 0,
  durationMedium1: 150,
  durationMedium2: 200,
  durationMedium3: 250,
  durationMedium4: 300,
  durationLong1: 350,
  durationLong2: 400,
  durationLong3: 450,
  durationLong4: 500,
};

/** Motion pattern resolved at runtime (durations may be clamped for reduced motion) */
export interface MotionPattern {
  duration: number;
  easing: readonly number[];
}

/** Get motion pattern with reduced motion consideration */
export function getMotionPattern(
  pattern: keyof typeof M3MotionPattern,
  reducedMotion: boolean = false
): MotionPattern {
  if (!reducedMotion) {
    return M3MotionPattern[pattern];
  }
  
  // Return simplified pattern for reduced motion
  const base = M3MotionPattern[pattern];
  return {
    ...base,
    duration: Math.min(base.duration, 300),
    easing: M3Easing.linear,
  };
}

/** Get spring config with reduced motion consideration */
export function getSpringConfig(
  config: keyof typeof M3Spring,
  reducedMotion: boolean = false
): SpringConfig {
  if (!reducedMotion) {
    return M3Spring[config];
  }
  
  // Return stiffer spring for reduced motion (less bounce)
  return {
    damping: 1.0,
    stiffness: 300,
    mass: 1,
  };
}

/** Timing config for Animated/Reanimated consumers (duration + bezier easing). */
export function getTimingConfig(
  pattern: keyof typeof M3MotionPattern,
  reducedMotion: boolean = false,
): { duration: number; easing: readonly number[] } {
  const base = getMotionPattern(pattern, reducedMotion);
  return { duration: base.duration, easing: base.easing as unknown as readonly number[] };
}
