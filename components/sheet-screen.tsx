import type { NativeStackNavigationOptions } from 'expo-router';
import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { goBack } from '@/components/screen-header';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { radius, spacing, useTheme } from '@/lib/theme';

/**
 * Stack options for a sheet. The sheet slides up from the bottom and leaves a
 * gap at the top, so the screen underneath stays visible. A shorter sheet
 * overrides the height: `{ ...sheetOptions, sheetAllowedDetents: [0.5] }`.
 */
export const sheetOptions: NativeStackNavigationOptions = {
  presentation: 'formSheet',
  sheetAllowedDetents: [0.92],
  sheetGrabberVisible: true,
  headerShown: false,
};

/**
 * The inside of a sheet: a title, a Close button, and a body that scrolls.
 * Close goes back, or to the inbox when the sheet was opened on its own.
 * A swipe or the Android Back button does the same thing, and is never the
 * only way out.
 *
 * Close sits on top of the scrolling body, in the top right, so the title can
 * start at the top of the sheet. On iOS the scroll view is the sheet's first
 * child, which is the shape the native sheet can size and scroll.
 */
export function SheetScreen({ title, children }: { title: string; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const close = (
    <View collapsable={false} pointerEvents="box-none" style={styles.closeWrap}>
      <Button
        variant="outline"
        size="icon"
        accessibilityLabel="Close"
        onPress={goBack}
        style={styles.close}>
        <Icon as={X} size={22} />
      </Button>
    </View>
  );
  const body = (
    <ScrollView
      style={[styles.body, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <Text variant="h2" aria-level={1} style={styles.title}>
        {title}
      </Text>
      <View style={styles.sections}>{children}</View>
    </ScrollView>
  );

  if (Platform.OS === 'ios') {
    return (
      <>
        {body}
        {close}
      </>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      {body}
      {close}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  closeWrap: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.xxl,
    zIndex: 1,
  },
  close: {
    borderRadius: radius.full,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.08)',
  },
  body: { flex: 1 },
  content: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxl,
  },
  title: { paddingRight: 48, marginBottom: spacing.sm },
  sections: { gap: spacing.xxl },
});
