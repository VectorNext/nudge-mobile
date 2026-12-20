import * as SwitchPrimitives from '@rn-primitives/switch';
import { I18nManager, StyleSheet } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { usePressableControl } from '@/components/ui/input';
import { radius, spacing, useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  track: {
    width: 56,
    height: 32,
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: 'transparent',
    paddingHorizontal: spacing.xxs,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
  },
  thumb: { width: 28, height: 28, borderRadius: radius.full, pointerEvents: 'none' },
});

/**
 * Sized like a native switch: 56 by 32, reaching 48 tall with the hit slop.
 * Give it an `accessibilityLabel`, or use `SwitchRow`. The thumb's position
 * shows the state, so it does not depend on colour, and both tracks are dark
 * enough to be seen against a card.
 */
export function Switch(props: React.ComponentProps<typeof SwitchPrimitives.Root>) {
  const { colors } = useTheme();
  const control = usePressableControl(props, [
    styles.track,
    { backgroundColor: props.checked ? colors.primary : colors.mutedForeground },
  ]);
  const offset = props.checked ? (I18nManager.isRTL ? -22 : 22) : 0;
  const position = useAnimatedStyle(
    () => ({
      transform: [
        { translateX: withTiming(offset, { duration: 150, reduceMotion: ReduceMotion.System }) },
      ],
    }),
    [offset]
  );

  return (
    <SwitchPrimitives.Root hitSlop={8} {...props} {...control}>
      <SwitchPrimitives.Thumb asChild>
        <Animated.View style={[styles.thumb, { backgroundColor: colors.background }, position]} />
      </SwitchPrimitives.Thumb>
    </SwitchPrimitives.Root>
  );
}
