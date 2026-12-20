import * as AlertDialogPrimitive from '@rn-primitives/alert-dialog';
import { Slot } from '@rn-primitives/slot';
import * as React from 'react';
import {
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { FadeIn, FadeOut, ReduceMotion } from 'react-native-reanimated';
import { FullWindowOverlay as RNFullWindowOverlay } from 'react-native-screens';

import { Button } from '@/components/ui/button';
import { NativeOnlyAnimatedView, useWebEntrance } from '@/components/ui/native-only-animated-view';
import { TextStyleContext } from '@/components/ui/text';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const AlertDialog = AlertDialogPrimitive.Root;

const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

const AlertDialogPortal = AlertDialogPrimitive.Portal;

const FullWindowOverlay = Platform.OS === 'ios' ? RNFullWindowOverlay : React.Fragment;
const WIDE_SCREEN = 640;

function AlertDialogOverlay({
  style,
  children,
  ...props
}: Omit<React.ComponentProps<typeof AlertDialogPrimitive.Overlay>, 'asChild'>) {
  const entrance = useWebEntrance('fade');

  return (
    <FullWindowOverlay>
      <AlertDialogPrimitive.Overlay
        {...props}
        style={[styles.overlay, entrance, style]}
        asChild={Platform.OS !== 'web'}>
        <NativeOnlyAnimatedView
          entering={FadeIn.duration(200).delay(50).reduceMotion(ReduceMotion.System)}
          exiting={FadeOut.duration(150).reduceMotion(ReduceMotion.System)}
          accessible={false}
          as="Pressable">
          {children}
        </NativeOnlyAnimatedView>
      </AlertDialogPrimitive.Overlay>
    </FullWindowOverlay>
  );
}

function AlertDialogContent({
  asChild,
  children,
  style,
  portalHost,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  portalHost?: string;
}) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const entrance = useWebEntrance('dialog');
  const Content = asChild ? Slot : View;

  return (
    <AlertDialogPortal hostName={portalHost}>
      <AlertDialogOverlay>
        <AlertDialogPrimitive.Content {...props} asChild>
          <Content
            style={[
              styles.content,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                maxWidth: width >= WIDE_SCREEN ? 512 : width - 2 * spacing.xxl,
              },
              entrance,
              style,
            ]}>
            {children}
          </Content>
        </AlertDialogPrimitive.Content>
      </AlertDialogOverlay>
    </AlertDialogPortal>
  );
}

function AlertDialogHeader({ style, ...props }: ViewProps) {
  const { width } = useWindowDimensions();

  return (
    <TextStyleContext.Provider value={{ textAlign: width >= WIDE_SCREEN ? 'left' : 'center' }}>
      <View {...props} style={[styles.header, style]} />
    </TextStyleContext.Provider>
  );
}

function AlertDialogFooter({ style, ...props }: ViewProps) {
  const { width } = useWindowDimensions();
  return (
    <View {...props} style={[styles.footer, width >= WIDE_SCREEN && styles.wideFooter, style]} />
  );
}

// The web primitives merge styles as objects, so flatten the text styles first.
function AlertDialogTitle({
  style,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  const { colors } = useTheme();
  const headerStyle = React.useContext(TextStyleContext);

  return (
    <AlertDialogPrimitive.Title
      role="heading"
      aria-level={2}
      {...props}
      style={StyleSheet.flatten([headerStyle, styles.title, { color: colors.foreground }, style])}
    />
  );
}

function AlertDialogDescription({
  style,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  const { colors } = useTheme();
  const headerStyle = React.useContext(TextStyleContext);

  return (
    <AlertDialogPrimitive.Description
      {...props}
      style={StyleSheet.flatten([
        headerStyle,
        styles.description,
        { color: colors.mutedForeground },
        style,
      ])}
    />
  );
}

function AlertDialogAction({
  children,
  style,
  variant = 'default',
  ...props
}: Omit<React.ComponentProps<typeof AlertDialogPrimitive.Action>, 'asChild'> & {
  variant?: 'default' | 'destructive';
}) {
  return (
    <AlertDialogPrimitive.Action {...props} asChild>
      <Button variant={variant} style={style}>
        {children}
      </Button>
    </AlertDialogPrimitive.Action>
  );
}

function AlertDialogCancel({
  children,
  style,
  ...props
}: Omit<React.ComponentProps<typeof AlertDialogPrimitive.Cancel>, 'asChild'>) {
  return (
    <AlertDialogPrimitive.Cancel {...props} asChild>
      <Button variant="outline" style={style}>
        {children}
      </Button>
    </AlertDialogPrimitive.Cancel>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    ...(Platform.OS === 'web' && ({ position: 'fixed' } as ViewStyle)),
    zIndex: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: spacing.sm,
  },
  content: {
    zIndex: 50,
    width: '100%',
    gap: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xxl,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -4px rgba(0, 0, 0, 0.05)',
  },
  header: { gap: spacing.sm },
  footer: { flexDirection: 'column-reverse', gap: spacing.sm },
  wideFooter: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end' },
  title: { ...typeScale.lg, fontFamily: FONT_FAMILY.semibold },
  description: { ...typeScale.base, fontFamily: FONT_FAMILY.regular },
});

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
};
