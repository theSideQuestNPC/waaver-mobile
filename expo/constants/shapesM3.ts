/**
 * Material 3 Expressive Shape Tokens for Waaver
 * 
 * Defines expressive shapes including:
 * - Rounded rectangles (existing, extended)
 * - SoftBurst approximations (using rounded corners)
 * - Cookie approximations (using rounded corners)
 * - Rounded icon containers
 * - Large expressive cards
 * - Fully rounded navigation elements
 * 
 * Note: True Material 3 Expressive polygonal shapes (7, 8, 9-sided) require custom SVG paths.
 * For React Native, we use rounded corner approximations that visually suggest the expressive shape language.
 */

/** Corner radius tokens (Material 3 Expressive) */
export const M3Radius = {
  // Small elements
  none: 0,
  extraSmall: 4,
  small: 8,
  medium: 12,
  
  // Cards and containers
  large: 16,
  extraLarge: 20,
  extraLargePlus: 28,
  
  // Fully rounded / pill
  full: 999,
  
  // Expressive shape approximations (rounded corners that suggest expressive shapes)
  // True polygonal shapes would require custom SVG paths; these are rounded approximations
  softBurst7: 24, // Suggests 7-sided shape
  softBurst8: 28, // Suggests 8-sided shape
  softBurst9: 32, // Suggests 9-sided shape
  
  cookie7: 20, // Suggests 7-sided shape
  cookie8: 24, // Suggests 8-sided shape
  cookie9: 28, // Suggests 9-sided shape
} as const;

/** Shape types for Material 3 Expressive */
export type M3ShapeType = 
  | 'rounded'
  | 'pill'
  | 'softBurst7'
  | 'softBurst8'
  | 'softBurst9'
  | 'cookie7'
  | 'cookie8'
  | 'cookie9';

/** Get border radius for a shape type */
export function getShapeRadius(shape: M3ShapeType): number {
  switch (shape) {
    case 'rounded':
      return M3Radius.large;
    case 'pill':
      return M3Radius.full;
    case 'softBurst7':
      return M3Radius.softBurst7;
    case 'softBurst8':
      return M3Radius.softBurst8;
    case 'softBurst9':
      return M3Radius.softBurst9;
    case 'cookie7':
      return M3Radius.cookie7;
    case 'cookie8':
      return M3Radius.cookie8;
    case 'cookie9':
      return M3Radius.cookie9;
    default:
      return M3Radius.medium;
  }
}

/** Shape usage guidelines */
export const M3ShapeUsage = {
  // Buttons
  button: 'pill',
  buttonSmall: 'rounded',
  buttonLarge: 'pill',
  
  // Cards
  card: 'softBurst8',
  cardLarge: 'rounded',
  cardExpressive: 'softBurst8',
  
  // Chips
  chip: 'pill',
  chipFilter: 'pill',
  
  // Navigation
  navigationDock: 'pill',
  navigationRail: 'rounded',
  navigationRailItem: 'pill',
  
  // Dialogs and sheets
  dialog: 'rounded',
  sheet: 'rounded',
  
  // Inputs
  textField: 'rounded',
  
  // Icons and badges
  iconContainer: 'pill',
  badge: 'pill',
  
  // Status indicators
  statusIndicator: 'softBurst7',
  
  // Download progress (wavy container)
  progressContainer: 'rounded',
  
  // Quick actions
  quickAction: 'cookie8',
} as const;

/** Expressive shape styles for React Native */
export interface ShapeStyle {
  borderRadius: number;
  overflow?: 'hidden' | 'visible';
}

/** Get shape style for a component */
export function getShapeStyle(component: keyof typeof M3ShapeUsage): ShapeStyle {
  const shape = M3ShapeUsage[component];
  const radius = getShapeRadius(shape);
  
  return {
    borderRadius: radius,
    overflow: 'hidden' as const,
  };
}
