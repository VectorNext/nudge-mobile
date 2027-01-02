import type { NativeStackNavigationOptions } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
 * The inside of a sheet: a title and a body that scrolls. A swipe or the
 * Android Back button closes it.
 *
 * On iOS the scroll view is the sheet's first child, which is the shape the
 * native sheet can size and scroll.
 */
export function SheetScreen({
  title,
  icon,
  children,
}: {
  title: ReactNode;
  icon?: LucideIcon;
  children?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const body = (
    <ScrollView
      style={[styles.body, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <View style={icon === undefined ? undefined : styles.heading}>
        {icon === undefined ? null : (
          <View aria-hidden style={[styles.icon, { backgroundColor: colors.accent }]}>
            <Icon as={icon} size={28} color={colors.primary} />
          </View>
        )}
        <Text
          variant="h2"
          aria-level={1}
          style={[styles.title, icon === undefined ? null : styles.titleCentered]}>
          {title}
        </Text>
      </View>
      <View style={styles.sections}>{children}</View>
    </ScrollView>
  );

  if (Platform.OS === 'ios') {
    return body;
  }

  return <View style={[styles.screen, { backgroundColor: colors.background }]}>{body}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  body: { flex: 1 },
  content: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.xxxl,
  },
  heading: { alignItems: 'center', gap: spacing.md },
  icon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  title: { marginBottom: spacing.sm },
  titleCentered: { textAlign: 'center', marginBottom: spacing.xl },
  sections: { gap: spacing.xl },
});
