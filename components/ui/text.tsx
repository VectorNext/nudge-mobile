import { Slot } from '@rn-primitives/slot';
import { createContext, useContext } from 'react';
import { StyleSheet, Text as NativeText, type TextStyle } from 'react-native';

import { typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

// A button or filter supplies its label and icon colour together.
export const TextStyleContext = createContext<TextStyle | undefined>(undefined);

const styles = StyleSheet.create({
  default: { ...typeScale.base, fontFamily: FONT_FAMILY.regular },
  h1: { ...typeScale.xxxl, fontFamily: FONT_FAMILY.semibold, letterSpacing: -0.75 },
  h2: { ...typeScale.xxl, fontFamily: FONT_FAMILY.semibold, letterSpacing: -0.6 },
  h3: { ...typeScale.xl, fontFamily: FONT_FAMILY.semibold, letterSpacing: -0.5 },
  h4: { ...typeScale.base, fontFamily: FONT_FAMILY.semibold },
  lead: { ...typeScale.lg, lineHeight: 24 },
  large: { ...typeScale.lg, fontFamily: FONT_FAMILY.semibold },
  small: { ...typeScale.sm, fontFamily: FONT_FAMILY.medium },
  muted: typeScale.sm,
});

type Variant = keyof typeof styles;
const levels: Partial<Record<Variant, number>> = { h1: 1, h2: 2, h3: 3, h4: 4 };

type TextProps = React.ComponentProps<typeof NativeText> & {
  variant?: Variant;
  asChild?: boolean;
  'aria-level'?: number;
};

export function Text({ asChild, variant = 'default', style, ...props }: TextProps) {
  const { colors } = useTheme();
  const inherited = useContext(TextStyleContext);
  const Component = asChild ? Slot : NativeText;
  const level = levels[variant];
  const muted = variant === 'lead' || variant === 'muted';

  return (
    <Component
      role={level ? 'heading' : undefined}
      aria-level={level}
      {...props}
      style={[
        styles.default,
        { color: colors.foreground },
        inherited,
        variant !== 'default' && styles[variant],
        muted && { color: colors.mutedForeground },
        style,
      ]}
    />
  );
}
