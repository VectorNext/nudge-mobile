import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { pageInset, radius, spacing, useTheme } from '@/lib/theme';
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View, type ViewProps } from 'react-native';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: pageInset,
    paddingVertical: 40,
  },
  icon: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  copy: { alignItems: 'center', gap: 6 },
  center: { textAlign: 'center' },
});

/**
 * What a screen shows when it has nothing to list, with the next step as
 * children. The icon is decoration.
 */
function Empty({
  icon,
  title,
  description,
  style,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  style?: ViewProps['style'];
  children?: React.ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <View aria-hidden style={[styles.icon, { backgroundColor: colors.accent }]}>
        <Icon as={icon} size={28} color={colors.primary} />
      </View>
      <View style={styles.copy}>
        <Text variant="h3" style={styles.center}>
          {title}
        </Text>
        {description ? (
          <Text style={[styles.center, { color: colors.mutedForeground }]}>{description}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export { Empty };
