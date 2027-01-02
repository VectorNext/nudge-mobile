import * as RadioGroupPrimitive from '@rn-primitives/radio-group';
import { StyleSheet, View } from 'react-native';

import { usePressableControl, type ValidationProps } from '@/components/ui/input';
import { radius, useTheme } from '@/lib/theme';

const SIZE = 16;
const DOT = 8;
const HIT_SLOP = 16;

const styles = StyleSheet.create({
  group: { gap: 0 },
  disabled: { opacity: 0.5 },
  item: {
    width: SIZE,
    height: SIZE,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.full,
  },
  indicator: {
    width: DOT,
    height: DOT,
    borderRadius: radius.full,
  },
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

/**
 * The circle is 16 across, matching the portal radio, and reaches 48 with the
 * hit slop. For a choice with a visible label, use `RadioOption` so the label
 * and the circle are one target.
 */
export function RadioGroupItem({
  checked,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> &
  ValidationProps & { checked?: boolean }) {
  const { colors, scheme } = useTheme();
  const control = usePressableControl(props, [
    styles.item,
    {
      borderColor: checked ? colors.primary : colors.mutedForeground,
      backgroundColor: checked ? colors.primary : 'transparent',
    },
    scheme === 'dark' && !checked && { backgroundColor: `${colors.input}4d` },
  ]);

  return (
    <RadioGroupPrimitive.Item hitSlop={HIT_SLOP} {...props} {...control}>
      <RadioGroupPrimitive.Indicator asChild>
        <View style={[styles.indicator, { backgroundColor: colors.primaryForeground }]} />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}
