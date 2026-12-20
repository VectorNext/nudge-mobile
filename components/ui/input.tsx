import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

export type ValidationProps = { 'aria-invalid'?: boolean | 'true' | 'false' };

const styles = StyleSheet.create({
  input: {
    width: '100%',
    minWidth: 0,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: FONT_FAMILY.regular,
    fontSize: typeScale.base.fontSize,
    lineHeight: typeScale.sm.lineHeight,
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
  },
  focused: { outlineWidth: 2, outlineOffset: 2, outlineStyle: 'solid', zIndex: 1 },
  disabled: { opacity: 0.5 },
});

function useControlState(props: ValidationProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const invalid = props['aria-invalid'] === true || props['aria-invalid'] === 'true';
  return {
    focused,
    setFocused,
    focusStyle: focused && { ...styles.focused, outlineColor: colors.ring },
    invalidStyle: invalid && { borderColor: colors.destructiveForeground },
  };
}

// Radix slots merge styles as objects on web, so resolve arrays and
// Pressable callbacks before they reach the slot.
export function usePressableControl(
  props: PressableProps & ValidationProps,
  base: StyleProp<ViewStyle>,
  activeStyle?: ViewStyle
) {
  const { focused, setFocused, focusStyle, invalidStyle } = useControlState(props);
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { style, disabled } = props;
  const state = { pressed, hovered, focused };
  const interactiveStyle = activeStyle || typeof style === 'function';

  return {
    onFocus(event) {
      setFocused(true);
      props.onFocus?.(event);
    },
    onBlur(event) {
      setFocused(false);
      props.onBlur?.(event);
    },
    onPressIn(event) {
      if (interactiveStyle) setPressed(true);
      props.onPressIn?.(event);
    },
    onPressOut(event) {
      if (interactiveStyle) setPressed(false);
      props.onPressOut?.(event);
    },
    onHoverIn(event) {
      if (interactiveStyle) setHovered(true);
      props.onHoverIn?.(event);
    },
    onHoverOut(event) {
      if (interactiveStyle) setHovered(false);
      props.onHoverOut?.(event);
    },
    style:
      StyleSheet.flatten([
        base,
        !disabled && (pressed || hovered) && activeStyle,
        disabled && styles.disabled,
        focusStyle,
        invalidStyle,
        typeof style === 'function' ? style(state) : style,
      ]) ?? undefined,
  } satisfies PressableProps;
}

/**
 * At least 48 tall, and taller when the phone's text size is large. Give it an
 * `accessibilityLabel` when no visible label is tied to it. A placeholder is
 * not a label. The border is the muted text colour, not the portal's input
 * colour, because the edge of a control needs 3:1 against what is behind it.
 */
export function Input({
  style,
  onFocus,
  onBlur,
  ...props
}: React.ComponentProps<typeof TextInput> & ValidationProps) {
  const { colors, scheme } = useTheme();
  const { focused, setFocused, focusStyle, invalidStyle } = useControlState(props);

  return (
    <TextInput
      placeholderTextColor={colors.mutedForeground}
      {...props}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      style={[
        styles.input,
        {
          backgroundColor: scheme === 'dark' ? `${colors.input}4d` : colors.card,
          color: colors.foreground,
          borderColor: focused ? colors.ring : colors.mutedForeground,
        },
        props.editable === false && styles.disabled,
        focusStyle,
        invalidStyle,
        style,
      ]}
    />
  );
}
