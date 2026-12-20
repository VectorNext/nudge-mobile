import type { ComponentProps } from 'react';
import { Platform, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type NativeOnlyAnimatedViewProps =
  | (ComponentProps<typeof Animated.View> & { as?: 'View' })
  | (ComponentProps<typeof AnimatedPressable> & { as: 'Pressable' });

/** Keep the web primitive's own element in charge of focus and positioning. */
function NativeOnlyAnimatedView(props: NativeOnlyAnimatedViewProps) {
  if (Platform.OS === 'web') {
    return <>{props.children}</>;
  }
  if (props.as === 'Pressable') {
    const { as, ...pressableProps } = props;
    return <AnimatedPressable {...pressableProps} />;
  }
  const { as, ...viewProps } = props;
  return <Animated.View {...viewProps} />;
}

// React Native Web compiles animationKeyframes only on static StyleSheet entries.
function entrance(transform: string, duration = 150): ViewStyle {
  return {
    animationDuration: `${duration}ms`,
    animationKeyframes: { from: { opacity: 0, transform } },
  } as ViewStyle;
}

const entrances = StyleSheet.create({
  fade: entrance('none'),
  dialog: entrance('scale(0.95)', 200),
  menu: entrance('scale(0.95)'),
  top: entrance('translateY(8px) scale(0.95)'),
  bottom: entrance('translateY(-8px) scale(0.95)'),
});

function useWebEntrance(name: keyof typeof entrances) {
  const reducedMotion = useReducedMotion();
  return Platform.OS === 'web' && !reducedMotion ? entrances[name] : undefined;
}

export { NativeOnlyAnimatedView, useWebEntrance };
