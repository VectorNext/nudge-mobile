import * as CheckboxPrimitive from '@rn-primitives/checkbox';
import { Check } from 'lucide-react-native';
import {
  Platform,
  StyleSheet,
  type ColorValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Icon } from '@/components/ui/icon';
import { usePressableControl, type ValidationProps } from '@/components/ui/input';
import { radius, spacing, useTheme } from '@/lib/theme';

const DEFAULT_HIT_SLOP = 12;

const styles = StyleSheet.create({
  box: {
    width: spacing.xxl,
    height: spacing.xxl,
    flexShrink: 0,
    borderRadius: radius.md,
    borderWidth: 2,
    overflow: 'hidden',
  },
  indicator: {
    height: '100%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/**
 * The box is 24 across and reaches 48 with the hit slop. For a choice with a
 * visible label, use `CheckboxOption` so the label and the box are one target.
 */
export function Checkbox({
  checkedStyle,
  indicatorStyle,
  iconColor,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> &
  ValidationProps & {
    checkedStyle?: StyleProp<ViewStyle>;
    indicatorStyle?: StyleProp<ViewStyle>;
    iconColor?: ColorValue;
  }) {
  const { colors, scheme } = useTheme();
  const control = usePressableControl(props, [
    styles.box,
    { borderColor: props.checked ? colors.primary : colors.mutedForeground },
    scheme === 'dark' && { backgroundColor: `${colors.input}4d` },
    props.checked && checkedStyle,
  ]);

  return (
    <CheckboxPrimitive.Root hitSlop={DEFAULT_HIT_SLOP} {...props} {...control}>
      <CheckboxPrimitive.Indicator
        style={StyleSheet.flatten([
          styles.indicator,
          { backgroundColor: colors.primary },
          indicatorStyle,
        ])}>
        <Icon
          as={Check}
          size={16}
          strokeWidth={Platform.OS === 'web' ? 2.5 : 3.5}
          color={iconColor ?? colors.primaryForeground}
          aria-hidden
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
