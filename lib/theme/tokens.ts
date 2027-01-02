import portalTheme from '@/tokens/portal-theme.json';

export type ColorScheme = 'light' | 'dark';
export type Appearance = ColorScheme | 'system';

export function resolveScheme(
  appearance: Appearance,
  system: string | null | undefined
): ColorScheme {
  if (appearance !== 'system') return appearance;
  return system === 'dark' ? 'dark' : 'light';
}

function colorsFor(scheme: ColorScheme) {
  const source = portalTheme[scheme];
  return {
    background: source.background.hex,
    foreground: source.foreground.hex,
    card: source.card.hex,
    cardForeground: source['card-foreground'].hex,
    popover: source.popover.hex,
    popoverForeground: source['popover-foreground'].hex,
    primary: source.primary.hex,
    primaryForeground: source['primary-foreground'].hex,
    secondary: source.secondary.hex,
    secondaryForeground: source['secondary-foreground'].hex,
    muted: source.muted.hex,
    mutedForeground: source['muted-foreground'].hex,
    accent: source.accent.hex,
    accentForeground: source['accent-foreground'].hex,
    border: source.border.hex,
    destructive: source.destructive.hex,
    destructiveForeground: source['destructive-foreground'].hex,
    success: source.success.hex,
    successForeground: source['success-foreground'].hex,
    input: source.input.hex,
    ring: source.ring.hex,
  };
}

export type ThemeColors = ReturnType<typeof colorsFor>;
export const THEME = { light: colorsFor('light'), dark: colorsFor('dark') };

/** Mix `front` over `behind` at `alpha`, as a translucent fill does. */
export function blend(front: string, behind: string, alpha: number): string {
  const channel = (hex: string, index: number) =>
    Number.parseInt(hex.replace('#', '').slice(index, index + 2), 16);
  const mixed = [0, 2, 4].map((index) =>
    Math.round(channel(front, index) * alpha + channel(behind, index) * (1 - alpha))
  );

  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** The login page paints accent at 40% over the background. */
export function washCanvas(colors: ThemeColors): string {
  return blend(colors.accent, colors.background, 0.4);
}

// The portal uses a 16px root. Keep the same base in logical units on mobile.
export function nativeRadius(value: string): number {
  const match = /^(\d+(?:\.\d+)?)(rem|px)$/.exec(value);
  if (!match) throw new Error(`Unsupported portal radius: ${value}`);
  return Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
}

const base = nativeRadius(portalTheme.radius);
export const radius = {
  sm: Math.max(0, base - 4),
  md: Math.max(0, base - 2),
  lg: base,
  xl: base + 4,
  xxl: base + 8,
  full: 9999,
};

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };
/** The inset from the screen edge for a header title and the content under it. */
export const pageInset = spacing.lg;
export const typeScale = {
  xs: { fontSize: 12, lineHeight: 16 },
  sm: { fontSize: 14, lineHeight: 20 },
  base: { fontSize: 16, lineHeight: 24 },
  lg: { fontSize: 18, lineHeight: 28 },
  xl: { fontSize: 20, lineHeight: 28 },
  xxl: { fontSize: 24, lineHeight: 32 },
  xxxl: { fontSize: 30, lineHeight: 36 },
};
