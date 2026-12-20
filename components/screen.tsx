import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/badge';
import { Text } from '@/components/ui/text';
import { spacing, useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    paddingTop: spacing.md,
  },
});

/**
 * Says on every tab that what is shown is sample data. A screen reader reads
 * the longer sentence.
 */
export function DemoBadge() {
  return (
    <Badge accessible accessibilityLabel="Demo. Everything shown is sample data." variant="outline">
      <Text>Demo</Text>
    </Badge>
  );
}

/**
 * A tab's screen: the title as the page heading, below the status bar, then
 * the content. The tab bar keeps the content clear of the bottom of the phone.
 */
export function TabScreen({
  title,
  action,
  children,
}: {
  title: string;
  /** A control for the whole screen, drawn beside the title. */
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.fill, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text variant="h1" style={styles.fill}>
          {title}
        </Text>
        {action}
        <DemoBadge />
      </View>
      {children}
    </View>
  );
}
