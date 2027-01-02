import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { pageInset, radius, spacing, useTheme } from '@/lib/theme';

/** Leaves this screen. If there is nowhere to go back to, the inbox. */
export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/**
 * A bar below the status bar. With Back, the title is centred. Without Back,
 * the title sits on the left, in line with the content. A control for the
 * whole screen can sit on the right.
 */
export function ScreenHeader({
  title,
  back = true,
  onBack = goBack,
  action,
  backgroundColor,
}: {
  title?: string;
  back?: boolean;
  onBack?: () => void;
  action?: React.ReactNode;
  backgroundColor?: string;
}) {
  const insets = useSafeAreaInsets();
  const { canvas } = useTheme();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: backgroundColor ?? canvas,
          paddingTop: insets.top + spacing.sm,
        },
      ]}>
      {back ? (
        <View style={styles.side}>
          <Button
            variant="outline"
            size="icon"
            accessibilityLabel="Back"
            onPress={onBack}
            style={styles.back}>
            <Icon as={ChevronLeft} size={22} />
          </Button>
        </View>
      ) : null}
      {title === undefined ? (
        <View style={styles.fill} />
      ) : (
        <Text variant="h1" style={[styles.title, back ? styles.titleCentred : null]}>
          {title}
        </Text>
      )}
      {back ? <View style={styles.side}>{action}</View> : action}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: pageInset,
    paddingBottom: spacing.md,
  },
  back: {
    borderRadius: radius.full,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.08)',
  },
  side: { width: 48, alignItems: 'center', justifyContent: 'center' },
  fill: { flex: 1 },
  title: { flex: 1 },
  titleCentred: { textAlign: 'center' },
});
