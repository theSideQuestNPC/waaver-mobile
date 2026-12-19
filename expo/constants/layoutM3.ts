/**
 * Material 3 Expressive Layout Tokens for Waaver
 * 
 * Extends existing spacing with adaptive spacing for different screen sizes
 * Edge-to-edge padding constants
 */

/** Spacing tokens (extended from existing theme.ts) */
export const M3Spacing = {
  // Existing tokens (preserved)
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  
  // Additional M3 tokens
  xxxxl: 48,
  xxxxx: 56,
  xxxxxx: 64,
  xxxxxxx: 72,
  xxxxxxxx: 80,
  xxxxxxxxx: 96,
} as const;

/** Edge-to-edge padding constants */
export const M3EdgeToEdge = {
  // Status bar padding (safe area top)
  statusBar: 0, // Handled by SafeAreaProvider
  
  // Navigation bar padding (safe area bottom)
  navigationBar: 0, // Handled by SafeAreaProvider
  
  // Side padding for different screen sizes
  sideCompact: 16, // Phone
  sideMedium: 24, // Tablet portrait
  sideExpanded: 32, // Tablet landscape / desktop
  
  // Navigation dock/rail padding
  dockPadding: 8,
  railPadding: 12,
  
  // Content padding from edges
  contentCompact: 16,
  contentMedium: 24,
  contentExpanded: 32,
  
  // Card margin
  cardMarginCompact: 12,
  cardMarginMedium: 16,
  cardMarginExpanded: 20,
} as const;

/** Window size class thresholds (dp) */
export const M3WindowSize = {
  compact: 600, // Phone
  medium: 840, // Tablet portrait
  expanded: 1200, // Tablet landscape / desktop
} as const;

/** Grid system */
export const M3Grid = {
  columns: {
    compact: 4,
    medium: 8,
    expanded: 12,
  },
  gutter: 16,
} as const;

/** Get spacing based on window size class */
export function getSpacingForWindow(
  windowSize: 'compact' | 'medium' | 'expanded',
  value: keyof typeof M3Spacing
): number {
  // For now, return the same value regardless of window size
  // Can be enhanced to scale spacing for larger screens
  return M3Spacing[value];
}

/** Get edge-to-edge padding based on window size class */
export function getEdgeToEdgePadding(
  windowSize: 'compact' | 'medium' | 'expanded'
): {
  side: number;
  content: number;
  cardMargin: number;
} {
  switch (windowSize) {
    case 'compact':
      return {
        side: M3EdgeToEdge.sideCompact,
        content: M3EdgeToEdge.contentCompact,
        cardMargin: M3EdgeToEdge.cardMarginCompact,
      };
    case 'medium':
      return {
        side: M3EdgeToEdge.sideMedium,
        content: M3EdgeToEdge.contentMedium,
        cardMargin: M3EdgeToEdge.cardMarginMedium,
      };
    case 'expanded':
      return {
        side: M3EdgeToEdge.sideExpanded,
        content: M3EdgeToEdge.contentExpanded,
        cardMargin: M3EdgeToEdge.cardMarginExpanded,
      };
  }
}

/** Navigation dock/rail dimensions */
export const M3Navigation = {
  dock: {
    height: 56,
    itemHeight: 56,
    iconSize: 24,
    padding: 8,
  },
  rail: {
    width: 80,
    itemHeight: 56,
    iconSize: 24,
    padding: 12,
  },
  railExpanded: {
    width: 256,
    itemHeight: 56,
    iconSize: 24,
    padding: 16,
  },
} as const;

/** Touch target size (Material 3 minimum is 48dp) */
export const M3Touch = {
  min: 48, // 48dp minimum per Material 3 guidelines
} as const;
