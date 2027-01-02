import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { radius, spacing, THEME, typeScale } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const FILL = THEME.light.destructive;
const INK = '#ffffff';

/**
 * A small red count. Hidden when the count is 0. The fill stays the light
 * destructive red in both appearances, because the dark destructive fill is
 * too close to a dark card to see. A parent that already names the count
 * should leave this hidden from a screen reader, which is the default.
 */
export function CountBadge({
  count,
  accessibilityLabel,
  style,
  ...props
}: React.ComponentProps<typeof View> & {
  count: number;
}) {
  if (count <= 0) {
    return null;
  }

  const text = count > 99 ? '99+' : String(count);

  return (
    <View
      {...props}
      aria-hidden={accessibilityLabel === undefined}
      accessibilityLabel={accessibilityLabel}
      style={[styles.badge, style]}>
      <Text style={styles.count}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 20,
    minHeight: 20,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: FILL,
  },
  count: {
    ...typeScale.xs,
    fontFamily: FONT_FAMILY.semibold,
    color: INK,
    textAlign: 'center',
  },
});
