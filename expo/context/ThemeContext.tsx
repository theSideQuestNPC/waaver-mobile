import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSettings } from './SettingsContext';
import { ThemeM3Context } from './ThemeM3Provider';
import { FontStyleName, resolveFontStyle } from '../constants/fontStyles';
import {
  AccentName,
  DEFAULT_ACCENT,
  DEFAULT_MODE,
  Radius,
  Spacing,
  ThemeColors,
  ThemeMode,
  Type,
  accents,
  alpha,
  setActiveFontStyle,
  buildColors,
  isDarkMode,
  radius,
  spacing,
  touch,
  type,
} from '../constants/theme';

export interface Theme {
  colors: ThemeColors;
  mode: ThemeMode;
  accent: AccentName;
  fontStyle: FontStyleName;
  dark: boolean;
  /** True while the Material 3 Expressive theme system is active; primitives switch to M3 shapes/surfaces. */
  expressive: boolean;
  spacing: Spacing;
  radius: Radius;
  type: Type;
  touch: typeof touch;
}

/**
 * Appearance fields the settings schema does not carry yet. Until the engine
 * types gain them, they are read defensively and fall back to oled + lime.
 */
interface ExtendedAppearance {
  mode?: ThemeMode | 'system';
  accent?: AccentName;
  fontStyle?: FontStyleName;
}

const ThemeContext = createContext<Theme | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings } = useSettings();
  const system = useColorScheme();
  // Material 3 Expressive sits above this provider; when it is off (or absent) this stays Classic.
  const m3 = useContext(ThemeM3Context);
  const expressive = m3?.themeSystem === 'expressive' ? m3 : null;
  // Depend on the scheme, not the whole context object: windowSize or setter
  // changes must not rebuild every screen's colours.
  const expressiveColors = expressive?.colors;
  const expressiveDark = expressive?.isDark;
  const appearance = settings.appearance as typeof settings.appearance & ExtendedAppearance;
  const legacyTheme = appearance.theme;
  const rawMode = appearance.mode;
  const rawAccent = appearance.accent;
  const fontStyle = resolveFontStyle(appearance.fontStyle);

  const value = useMemo<Theme>(() => {
    const mode: ThemeMode =
      rawMode === 'system'
        ? system === 'light'
          ? 'light'
          : DEFAULT_MODE
        : rawMode && rawMode in { oled: 1, dim: 1, light: 1 }
          ? rawMode
          : DEFAULT_MODE;
    const accent: AccentName = rawAccent && Object.prototype.hasOwnProperty.call(accents, rawAccent) ? rawAccent : DEFAULT_ACCENT;
    // Fonts are live tokens (constants/theme.ts). Set them before any child reads `type`; the new
    // `colors` object below makes every memoised makeStyles(colors) run again with the new fonts.
    setActiveFontStyle(fontStyle);
    // PURE_OLED keeps its true-black backdrop; TACTICAL_DARK is the standard oled palette.
    const pureBlack = !rawMode && legacyTheme === 'PURE_OLED';
    const colors = buildColors(mode, accent, pureBlack);
    // Expressive recolours the shared palette from the M3 scheme while keeping every role name,
    // so the 70 screens get the new look without a file-by-file rewrite. Semantic colours
    // (download/upload/success/warning/danger/groups) keep their proven contrast values.
    if (expressiveColors) {
      const s = expressiveColors as unknown as Record<string, string>;
      colors.bg = s.background ?? colors.bg;
      colors.surface = s.surface ?? colors.surface;
      colors.surfaceRaised = s.surfaceContainerHigh ?? colors.surfaceRaised;
      colors.border = s.outlineVariant ?? colors.border;
      colors.borderStrong = s.outline ?? colors.borderStrong;
      colors.outline = s.outlineVariant ?? colors.outline;
      colors.text = s.onSurface ?? colors.text;
      colors.textMuted = s.onSurfaceVariant ?? colors.textMuted;
      colors.textFaint = s.outline ?? colors.textFaint;
      colors.accent = s.primary ?? colors.accent;
      colors.onAccent = s.onPrimary ?? colors.onAccent;
      colors.accentText = s.primary ?? colors.accentText;
      colors.overlay = s.scrim ?? colors.overlay;
      colors.focus = s.primary ?? colors.focus;
      const fill = colors.accent;
      colors.firstBg = alpha(fill, 0.1);
      colors.firstFg = fill;
      colors.firstBorder = fill;
      colors.selBg = alpha(fill, 0.08);
      colors.selBorder = fill;
    }
    return {
      colors,
      mode,
      accent,
      fontStyle,
      dark: expressiveColors ? expressiveDark === true : isDarkMode(mode),
      expressive: expressiveColors !== undefined,
      spacing,
      radius,
      type,
      touch,
    };
  }, [rawMode, rawAccent, legacyTheme, system, fontStyle, expressiveColors, expressiveDark]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
