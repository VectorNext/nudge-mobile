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
import { useTheme } from '@/lib/theme';

const SIZE = 16;
const HIT_SLOP = 16;

const styles = StyleSheet.create({
  box: {
    width: SIZE,
    height: SIZE,
    flexShrink: 0,
    borderRadius: 4,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicator: {
    height: '100%',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/**
 * The box is 16 across, matching the portal checkbox, and reaches 48 with the
 * hit slop. For a choice with a visible label, use `CheckboxOption` so the
 * label and the box are one target.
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
    {
      borderColor: props.checked ? colors.primary : colors.mutedForeground,
      backgroundColor: props.checked ? colors.primary : 'transparent',
    },
    scheme === 'dark' && !props.checked && { backgroundColor: `${colors.input}4d` },
    props.checked && checkedStyle,
  ]);

  return (
    <CheckboxPrimitive.Root hitSlop={HIT_SLOP} {...props} {...control}>
      <CheckboxPrimitive.Indicator
        style={StyleSheet.flatten([styles.indicator, indicatorStyle])}>
        <Icon
          as={Check}
          size={14}
          strokeWidth={Platform.OS === 'web' ? 2.5 : 3}
          color={iconColor ?? colors.primaryForeground}
          aria-hidden
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
