import type { PixelIconName } from '../PixelIcon';
import type { M3ColorScheme } from '../../constants/themeM3';

export interface TransferCardPalette {
  background: string;
  foreground: string;
  iconBackground: string;
  iconForeground: string;
}

export function cardIconPalette(icon: PixelIconName, colors: M3ColorScheme): TransferCardPalette {
  switch (icon) {
    case 'file-disc':
      return {
        background: colors.primaryContainer,
        foreground: colors.onPrimaryContainer,
        iconBackground: colors.primary,
        iconForeground: colors.onPrimary,
      };
    case 'file-video':
    case 'file-app':
      return {
        background: colors.secondaryContainer,
        foreground: colors.onSecondaryContainer,
        iconBackground: colors.secondary,
        iconForeground: colors.onSecondary,
      };
    case 'file-image':
    case 'file-audio':
    case 'file-archive':
      return {
        background: colors.tertiaryContainer,
        foreground: colors.onTertiaryContainer,
        iconBackground: colors.tertiary,
        iconForeground: colors.onTertiary,
      };
    default:
      return {
        background: colors.primaryContainer,
        foreground: colors.onPrimaryContainer,
        iconBackground: colors.primary,
        iconForeground: colors.onPrimary,
      };
  }
}
