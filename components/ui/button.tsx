import { useState } from 'react';
import { Pressable, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';

import { TextStyleContext } from '@/components/ui/text';
import { radius, spacing, typeScale, useTheme, type ThemeColors } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

type Variant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
export type ButtonProps = React.ComponentProps<typeof Pressable> & {
  variant?: Variant;
  size?: keyof typeof sizes;
  'aria-invalid'?: boolean;
};

const sizes = StyleSheet.create({
  default: { minHeight: 48, paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  sm: {
    minHeight: 36,
    minWidth: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 6,
  },
  lg: { minHeight: 56, paddingHorizontal: spacing.xxl, paddingVertical: 14 },
  icon: { width: 40, height: 40, borderRadius: radius.full },
});

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
  },
  label: { fontFamily: FONT_FAMILY.medium, textAlign: 'center', flexShrink: 1 },
  disabled: { opacity: 0.5 },
  focused: { outlineWidth: 2, outlineOffset: 2, outlineStyle: 'solid' },
});

function appearance(
  variant: Variant,
  colors: ThemeColors,
  dark: boolean,
  active: boolean
): [ViewStyle, TextStyle] {
  switch (variant) {
    case 'default':
      return [
        { backgroundColor: active ? `${colors.primary}e6` : colors.primary },
        { color: colors.primaryForeground },
      ];
    case 'destructive':
      return [
        {
          backgroundColor: colors.destructive,
          boxShadow: active ? 'inset 0 0 0 2px rgba(0, 0, 0, 0.25)' : 'none',
        },
        { color: '#ffffff' },
      ];
    case 'secondary':
      return [
        { backgroundColor: active ? `${colors.secondary}cc` : colors.secondary },
        { color: colors.secondaryForeground },
      ];
    case 'outline':
      return [
        {
          backgroundColor: dark
            ? `${colors.input}${active ? '80' : '4d'}`
            : active
              ? colors.accent
              : colors.card,
          borderWidth: 1,
          borderColor: dark ? colors.input : colors.border,
        },
        { color: active ? colors.accentForeground : colors.foreground },
      ];
    case 'ghost':
      return [
        { backgroundColor: active ? colors.accent : 'transparent' },
        { color: active ? colors.accentForeground : colors.foreground },
      ];
    case 'link':
      return [{}, { color: colors.primary, textDecorationLine: active ? 'underline' : 'none' }];
  }
}

export function Button({
  variant = 'default',
  size = 'default',
  style,
  children,
  disabled,
  onFocus,
  onBlur,
  ...props
}: ButtonProps) {
  const { colors, scheme } = useTheme();
  const [focused, setFocused] = useState(false);
  const [normal, label] = appearance(variant, colors, scheme === 'dark', false);
  const [active, activeLabel] = appearance(variant, colors, scheme === 'dark', true);

  return (
    <Pressable
      role="button"
      disabled={disabled}
      hitSlop={size === 'icon' ? 4 : size === 'sm' ? 6 : undefined}
      {...props}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={(state) => [
        styles.button,
        sizes[size],
        state.pressed || state.hovered ? active : normal,
        focused && styles.focused,
        focused && { outlineColor: colors.ring },
        props['aria-invalid'] && { borderColor: colors.destructiveForeground, borderWidth: 1 },
        disabled && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}>
      {(state) => (
        <TextStyleContext.Provider
          value={{
            ...styles.label,
            ...(size === 'sm' ? typeScale.sm : typeScale.base),
            ...(state.pressed || state.hovered ? activeLabel : label),
          }}>
          {typeof children === 'function' ? children(state) : children}
        </TextStyleContext.Provider>
      )}
    </Pressable>
  );
}
