import * as TogglePrimitive from '@rn-primitives/toggle';
import { StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { usePressableControl, type ValidationProps } from '@/components/ui/input';
import { TextStyleContext } from '@/components/ui/text';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const sizes = StyleSheet.create({
  default: {
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  sm: { minHeight: 36, minWidth: 36, paddingHorizontal: spacing.md, paddingVertical: 6 },
  lg: { minHeight: 48, minWidth: 48, paddingHorizontal: spacing.xl, paddingVertical: 10 },
});

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'transparent',
  },
  text: { ...typeScale.sm, fontFamily: FONT_FAMILY.medium, flexShrink: 1, textAlign: 'center' },
  icon: { flexShrink: 0 },
});

export type ToggleVariants = {
  variant?: 'default' | 'outline';
  size?: keyof typeof sizes;
};

/**
 * A pressed toggle is filled with the primary colour. The portal's pale accent
 * is too close to the page behind it to show which one is chosen.
 */
export function useToggle(
  props: PressableProps & ValidationProps,
  selected: boolean,
  { variant, size = 'default' }: ToggleVariants,
  groupStyle?: StyleProp<ViewStyle>
) {
  const { colors } = useTheme();
  const outlined = variant === 'outline';
  const control = usePressableControl(
    props,
    [
      styles.toggle,
      sizes[size],
      outlined && {
        borderWidth: 1,
        borderColor: colors.mutedForeground,
        backgroundColor: colors.card,
      },
      selected && { backgroundColor: colors.primary, borderColor: colors.primary },
      groupStyle,
    ],
    { backgroundColor: selected ? `${colors.primary}e6` : outlined ? colors.accent : colors.muted }
  );
  const textStyle = {
    ...styles.text,
    color: selected ? colors.primaryForeground : colors.foreground,
  };
  const hitSlop = (48 - sizes[size].minHeight) / 2;
  return { control, textStyle, hitSlop };
}

export function Toggle({
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & ToggleVariants & ValidationProps) {
  const { control, textStyle, hitSlop } = useToggle(props, props.pressed, { variant, size });

  return (
    <TextStyleContext.Provider value={textStyle}>
      <TogglePrimitive.Root hitSlop={hitSlop} {...props} {...control} />
    </TextStyleContext.Provider>
  );
}

export function ToggleIcon({ style, ...props }: React.ComponentProps<typeof Icon>) {
  return <Icon size={16} aria-hidden {...props} style={[styles.icon, style]} />;
}
