import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import { createContext, useContext } from 'react';

import { FONT_FAMILY } from '@/lib/theme/fonts';
import { THEME, washCanvas, type ColorScheme, type ThemeColors } from '@/lib/theme/tokens';

export * from '@/lib/theme/tokens';
export const SchemeContext = createContext<ColorScheme>('light');

/**
 * The family already names the weight, so the weight stays normal. Asking for
 * both would have Android embolden a file that is already bold.
 */
const fonts: Theme['fonts'] = {
  regular: { fontFamily: FONT_FAMILY.regular, fontWeight: 'normal' },
  medium: { fontFamily: FONT_FAMILY.medium, fontWeight: 'normal' },
  bold: { fontFamily: FONT_FAMILY.semibold, fontWeight: 'normal' },
  heavy: { fontFamily: FONT_FAMILY.bold, fontWeight: 'normal' },
};

function navigationTheme(scheme: ColorScheme): Theme {
  const colors = THEME[scheme];

  return {
    ...(scheme === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      background: washCanvas(colors),
      border: colors.border,
      card: colors.card,
      notification: colors.destructive,
      primary: colors.primary,
      text: colors.foreground,
    },
    fonts,
  };
}

export const NAV_THEME: Record<ColorScheme, Theme> = {
  light: navigationTheme('light'),
  dark: navigationTheme('dark'),
};

/**
 * The colour scheme on screen now, its colours, and the wash used behind
 * every screen. The wash is the login page: accent at 40% over the background.
 */
export function useTheme(): { scheme: ColorScheme; colors: ThemeColors; canvas: string } {
  const scheme = useContext(SchemeContext);
  const colors = THEME[scheme];

  return { scheme, colors, canvas: washCanvas(colors) };
}
