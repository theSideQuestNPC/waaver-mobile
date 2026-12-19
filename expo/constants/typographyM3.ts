/**
 * Material 3 Expressive Typography System for Waaver
 * 
 * Extends the existing fontStyles.ts with Plus Jakarta Sans and Roboto Mono
 * Preserves existing font styles (Clean, Retro, Mono) as options
 * New default: Plus Jakarta Sans headings/body + Roboto Mono for technical
 */

import { FONT_NAMES, FONT_STYLES, fontFamilies, type FontStyleName } from './fontStyles';
import { PixelRatio, type TextStyle } from 'react-native';

/** M3 Typography scale (Material 3) */
export const M3TypeScale = {
  displayLarge: { fontSize: 57, lineHeight: 64, fontWeight: '400' },
  displayMedium: { fontSize: 45, lineHeight: 52, fontWeight: '400' },
  displaySmall: { fontSize: 36, lineHeight: 44, fontWeight: '400' },
  
  headlineLarge: { fontSize: 32, lineHeight: 40, fontWeight: '400' },
  headlineMedium: { fontSize: 28, lineHeight: 36, fontWeight: '400' },
  headlineSmall: { fontSize: 24, lineHeight: 32, fontWeight: '400' },
  
  titleLarge: { fontSize: 22, lineHeight: 28, fontWeight: '400' },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '500' },
  titleSmall: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
  
  labelLarge: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  labelSmall: { fontSize: 11, lineHeight: 16, fontWeight: '500' },
} as const;

/** Expressive font style is now part of FONT_STYLES in fontStyles.ts */
export const EXPRESSIVE_FONT_STYLE: FontStyleName = 'expressive';

/** Extended font family configuration (now matches fontStyles.ts) */
export const expressiveFontFamilies = fontFamilies;

/** Font names (now matches fontStyles.ts) */
export const M3_FONT_NAMES = FONT_NAMES;

/** M3 Typography slots */
export interface M3Typography {
  // Display
  displayLarge: TextStyle;
  displayMedium: TextStyle;
  displaySmall: TextStyle;
  
  // Headline
  headlineLarge: TextStyle;
  headlineMedium: TextStyle;
  headlineSmall: TextStyle;
  
  // Title
  titleLarge: TextStyle;
  titleMedium: TextStyle;
  titleSmall: TextStyle;
  
  // Body
  bodyLarge: TextStyle;
  bodyMedium: TextStyle;
  bodySmall: TextStyle;
  
  // Label
  labelLarge: TextStyle;
  labelMedium: TextStyle;
  labelSmall: TextStyle;
  
  // Special slots (for Waaver-specific use)
  brand: TextStyle; // MAGLEV wordmark
  mono: TextStyle; // Technical info (sizes, speeds, hashes)
  monoBold: TextStyle; // Emphasized technical info
}

/** Get M3 typography for a given font style */
export function getM3Typography(style: FontStyleName = 'expressive'): M3Typography {
  const families = expressiveFontFamilies[style] || expressiveFontFamilies.clean;
  
  const base = {
    fontFamily: families.heading,
  };
  
  const monoBase: TextStyle = {
    fontFamily: families.mono,
    fontVariant: ['tabular-nums'],
  };
  const monoBold: TextStyle = {
    fontFamily: families.monoBold,
    fontVariant: ['tabular-nums'],
  };
  
  return {
    // Display
    displayLarge: { ...base, ...M3TypeScale.displayLarge },
    displayMedium: { ...base, ...M3TypeScale.displayMedium },
    displaySmall: { ...base, ...M3TypeScale.displaySmall },
    
    // Headline
    headlineLarge: { ...base, ...M3TypeScale.headlineLarge },
    headlineMedium: { ...base, ...M3TypeScale.headlineMedium },
    headlineSmall: { ...base, ...M3TypeScale.headlineSmall },
    
    // Title
    titleLarge: { ...base, ...M3TypeScale.titleLarge },
    titleMedium: { ...base, ...M3TypeScale.titleMedium },
    titleSmall: { ...base, ...M3TypeScale.titleSmall },
    
    // Body
    bodyLarge: { fontFamily: families.body, ...M3TypeScale.bodyLarge },
    bodyMedium: { fontFamily: families.body, ...M3TypeScale.bodyMedium },
    bodySmall: { fontFamily: families.body, ...M3TypeScale.bodySmall },
    
    // Label
    labelLarge: { fontFamily: families.body, ...M3TypeScale.labelLarge },
    labelMedium: { fontFamily: families.body, ...M3TypeScale.labelMedium },
    labelSmall: { fontFamily: families.body, ...M3TypeScale.labelSmall },
    
    // Special slots
    brand: { fontFamily: families.brand },
    mono: monoBase,
    monoBold,
  };
}

/** Font scale support for accessibility (up to 200%) */
export function scaleTypography(typo: M3Typography, scale: number): M3Typography {
  const scaleValue = (value: number | undefined) => (value === undefined ? undefined : Math.round(value * scale));
  
  return {
    displayLarge: { ...typo.displayLarge, fontSize: scaleValue(typo.displayLarge.fontSize), lineHeight: scaleValue(typo.displayLarge.lineHeight) },
    displayMedium: { ...typo.displayMedium, fontSize: scaleValue(typo.displayMedium.fontSize), lineHeight: scaleValue(typo.displayMedium.lineHeight) },
    displaySmall: { ...typo.displaySmall, fontSize: scaleValue(typo.displaySmall.fontSize), lineHeight: scaleValue(typo.displaySmall.lineHeight) },
    headlineLarge: { ...typo.headlineLarge, fontSize: scaleValue(typo.headlineLarge.fontSize), lineHeight: scaleValue(typo.headlineLarge.lineHeight) },
    headlineMedium: { ...typo.headlineMedium, fontSize: scaleValue(typo.headlineMedium.fontSize), lineHeight: scaleValue(typo.headlineMedium.lineHeight) },
    headlineSmall: { ...typo.headlineSmall, fontSize: scaleValue(typo.headlineSmall.fontSize), lineHeight: scaleValue(typo.headlineSmall.lineHeight) },
    titleLarge: { ...typo.titleLarge, fontSize: scaleValue(typo.titleLarge.fontSize), lineHeight: scaleValue(typo.titleLarge.lineHeight) },
    titleMedium: { ...typo.titleMedium, fontSize: scaleValue(typo.titleMedium.fontSize), lineHeight: scaleValue(typo.titleMedium.lineHeight) },
    titleSmall: { ...typo.titleSmall, fontSize: scaleValue(typo.titleSmall.fontSize), lineHeight: scaleValue(typo.titleSmall.lineHeight) },
    bodyLarge: { ...typo.bodyLarge, fontSize: scaleValue(typo.bodyLarge.fontSize), lineHeight: scaleValue(typo.bodyLarge.lineHeight) },
    bodyMedium: { ...typo.bodyMedium, fontSize: scaleValue(typo.bodyMedium.fontSize), lineHeight: scaleValue(typo.bodyMedium.lineHeight) },
    bodySmall: { ...typo.bodySmall, fontSize: scaleValue(typo.bodySmall.fontSize), lineHeight: scaleValue(typo.bodySmall.lineHeight) },
    labelLarge: { ...typo.labelLarge, fontSize: scaleValue(typo.labelLarge.fontSize), lineHeight: scaleValue(typo.labelLarge.lineHeight) },
    labelMedium: { ...typo.labelMedium, fontSize: scaleValue(typo.labelMedium.fontSize), lineHeight: scaleValue(typo.labelMedium.lineHeight) },
    labelSmall: { ...typo.labelSmall, fontSize: scaleValue(typo.labelSmall.fontSize), lineHeight: scaleValue(typo.labelSmall.lineHeight) },
    brand: typo.brand,
    mono: typo.mono,
    monoBold: typo.monoBold,
  };
}

/** Get system font scale (1.0 to 2.0) using React Native's PixelRatio */
export function getFontScale(): number {
  const fontScale = PixelRatio.getFontScale();
  // Clamp between 1.0 and 2.0 for accessibility
  return Math.max(1.0, Math.min(2.0, fontScale));
}
