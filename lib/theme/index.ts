import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import { useColorScheme } from 'nativewind';

import { FONT_FAMILY } from '@/lib/theme/fonts';
import portalTheme from '@/tokens/portal-theme.json';

export type ColorScheme = 'light' | 'dark';

/**
 * The portal colours as hex, for the places a class name cannot reach: the
 * navigator, an icon's colour prop, and the pull-to-refresh spinner.
 * Everything else uses the Tailwind classes, which read the same snapshot
 * through global.css.
 */
function colorsFor(scheme: ColorScheme) {
  const source = portalTheme[scheme];

  return {
    background: source.background.hex,
    foreground: source.foreground.hex,
    card: source.card.hex,
    primary: source.primary.hex,
    primaryForeground: source['primary-foreground'].hex,
    muted: source.muted.hex,
    mutedForeground: source['muted-foreground'].hex,
    border: source.border.hex,
    destructive: source.destructive.hex,
  };
}

export type ThemeColors = ReturnType<typeof colorsFor>;

export const THEME: Record<ColorScheme, ThemeColors> = {
  light: colorsFor('light'),
  dark: colorsFor('dark'),
};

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
      background: colors.background,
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
 * The colour scheme on screen now, and its colours.
 */
export function useTheme(): { scheme: ColorScheme; colors: ThemeColors } {
  const { colorScheme } = useColorScheme();
  const scheme: ColorScheme = colorScheme === 'dark' ? 'dark' : 'light';

  return { scheme, colors: THEME[scheme] };
}
