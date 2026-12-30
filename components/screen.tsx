import { StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/screen-header';
import { useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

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
  const { colors } = useTheme();

  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <ScreenHeader title={title} back={false} action={action} />
      {children}
    </View>
  );
}
