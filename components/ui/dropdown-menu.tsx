import * as DropdownMenuPrimitive from '@rn-primitives/dropdown-menu';
import { Slot } from '@rn-primitives/slot';
import * as React from 'react';
import {
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { FullWindowOverlay as RNFullWindowOverlay } from 'react-native-screens';

import { NativeOnlyAnimatedView, useWebEntrance } from '@/components/ui/native-only-animated-view';
import { TextStyleContext } from '@/components/ui/text';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';

/**
 * A menu of actions that opens from a button. Only the parts the app uses are
 * here: the menu, its trigger, its content, and an item. Each item is at
 * least 48 tall. The menu fades in, and not at all when the phone asks for
 * reduced motion.
 */
const DropdownMenu = DropdownMenuPrimitive.Root;

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

const FullWindowOverlay = Platform.OS === 'ios' ? RNFullWindowOverlay : React.Fragment;

function DropdownMenuContent({
  asChild,
  children,
  style,
  overlayStyle,
  portalHost,
  ...props
}: Omit<React.ComponentProps<typeof DropdownMenuPrimitive.Content>, 'style'> & {
  style?: StyleProp<ViewStyle>;
  overlayStyle?: StyleProp<ViewStyle>;
  portalHost?: string;
}) {
  const { colors } = useTheme();
  const entrance = useWebEntrance(props.side ?? 'menu');
  const Content = asChild ? Slot : Pressable;

  return (
    <DropdownMenuPrimitive.Portal hostName={portalHost}>
      <FullWindowOverlay>
        <DropdownMenuPrimitive.Overlay
          style={[Platform.OS !== 'web' && StyleSheet.absoluteFill, overlayStyle]}
          asChild={Platform.OS !== 'web'}>
          <NativeOnlyAnimatedView
            entering={FadeIn.reduceMotion(ReduceMotion.System)}
            as="Pressable">
            <TextStyleContext.Provider value={{ color: colors.popoverForeground }}>
              <DropdownMenuPrimitive.Content {...props} asChild>
                <Content
                  style={[
                    styles.content,
                    { backgroundColor: colors.popover, borderColor: colors.border },
                    entrance,
                    style,
                  ]}>
                  {children}
                </Content>
              </DropdownMenuPrimitive.Content>
            </TextStyleContext.Provider>
          </NativeOnlyAnimatedView>
        </DropdownMenuPrimitive.Overlay>
      </FullWindowOverlay>
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuItem({
  asChild,
  children,
  style,
  disabled,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item>) {
  const { colors } = useTheme();
  const [focused, setFocused] = React.useState(false);
  const Item = asChild ? Slot : Pressable;

  // Keep the press style callback on the child: the web primitive spreads styles as objects.
  return (
    <TextStyleContext.Provider
      value={{
        ...typeScale.base,
        color: focused ? colors.accentForeground : colors.popoverForeground,
        userSelect: 'none',
      }}>
      <DropdownMenuPrimitive.Item {...props} disabled={disabled} asChild>
        <Item
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={(state: PressableStateCallbackType) => [
            styles.item,
            (state.pressed || focused) && { backgroundColor: colors.accent },
            focused && styles.focused,
            focused && { outlineColor: colors.ring },
            disabled && styles.disabled,
            typeof style === 'function' ? style(state) : style,
          ]}>
          {children}
        </Item>
      </DropdownMenuPrimitive.Item>
    </TextStyleContext.Provider>
  );
}

const styles = StyleSheet.create({
  content: {
    minWidth: 224,
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.xs,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -4px rgba(0, 0, 0, 0.05)',
    ...(Platform.OS === 'web' && ({ zIndex: 50, cursor: 'default' } as ViewStyle)),
  },
  item: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    ...(Platform.OS === 'web' && ({ cursor: 'default' } as ViewStyle)),
  },
  focused: { outlineWidth: 2, outlineStyle: 'solid', outlineOffset: -2 },
  disabled: {
    opacity: 0.5,
    ...(Platform.OS === 'web' && { pointerEvents: 'none' }),
  },
});

export { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger };
