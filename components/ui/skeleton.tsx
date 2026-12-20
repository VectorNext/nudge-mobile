import { StyleSheet, View } from 'react-native';

import { radius, useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  bar: { height: 16, borderRadius: radius.md },
});

/** Still placeholders don't require motion to convey the loading state. */
export function Skeleton({ style, ...props }: React.ComponentProps<typeof View>) {
  const { colors } = useTheme();
  return <View {...props} style={[styles.bar, { backgroundColor: colors.accent }, style]} />;
}
