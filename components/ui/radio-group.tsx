import * as RadioGroupPrimitive from '@rn-primitives/radio-group';
import { StyleSheet } from 'react-native';

import { usePressableControl, type ValidationProps } from '@/components/ui/input';
import { radius, spacing, useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  disabled: { opacity: 0.5 },
  item: {
    width: spacing.xxl,
    height: spacing.xxl,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: radius.full,
  },
  indicator: { width: spacing.md, height: spacing.md, borderRadius: radius.full },
});

export function RadioGroup({
  style,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      {...props}
      style={StyleSheet.flatten([styles.group, props.disabled && styles.disabled, style])}
    />
  );
}

const DEFAULT_HIT_SLOP = 12;

/**
 * The circle is 24 across and reaches 48 with the hit slop. For a choice with
 * a visible label, use `RadioOption` so the label and the circle are one target.
 */
export function RadioGroupItem(
  props: React.ComponentProps<typeof RadioGroupPrimitive.Item> & ValidationProps
) {
  const { colors, scheme } = useTheme();
  const control = usePressableControl(props, [
    styles.item,
    { borderColor: colors.mutedForeground },
    scheme === 'dark' && { backgroundColor: `${colors.input}4d` },
  ]);

  return (
    <RadioGroupPrimitive.Item hitSlop={DEFAULT_HIT_SLOP} {...props} {...control}>
      <RadioGroupPrimitive.Indicator
        style={{ ...styles.indicator, backgroundColor: colors.primary }}
      />
    </RadioGroupPrimitive.Item>
  );
}
