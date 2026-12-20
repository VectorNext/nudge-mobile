import * as LabelPrimitive from '@rn-primitives/label';
import { StyleSheet } from 'react-native';

import { usePressableControl } from '@/components/ui/input';
import { spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  target: { minWidth: 48, minHeight: 48 },
  text: { ...typeScale.base, fontFamily: FONT_FAMILY.regular, flexShrink: 1 },
});

export function Label({
  style,
  onPress,
  onLongPress,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Text>) {
  const { colors } = useTheme();
  const interactive = !!(onPress || onLongPress);
  const control = usePressableControl({ disabled, onPressIn, onPressOut }, [
    styles.root,
    interactive && styles.target,
  ]);

  return (
    <LabelPrimitive.Root
      {...control}
      tabIndex={interactive && !disabled ? 0 : -1}
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}>
      <LabelPrimitive.Text
        selectable={false}
        {...props}
        style={StyleSheet.flatten([styles.text, { color: colors.foreground }, style])}
      />
    </LabelPrimitive.Root>
  );
}
