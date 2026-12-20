import type { LucideIcon } from 'lucide-react-native';
import { createContext, useContext } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

type AlertProps = React.ComponentProps<typeof View> & {
  icon: LucideIcon;
  iconColor?: string;
  variant?: 'default' | 'destructive';
};
const ErrorContext = createContext(false);

const styles = StyleSheet.create({
  notice: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  icon: { paddingTop: spacing.xxs },
  copy: { flex: 1, gap: spacing.xs },
  title: { fontFamily: FONT_FAMILY.medium },
});

/** Use role="none" for standing notices that shouldn't interrupt a screen reader. */
export function Alert({ icon, iconColor, variant, children, style, ...props }: AlertProps) {
  const { colors } = useTheme();
  const error = variant === 'destructive';
  return (
    <View
      role="alert"
      {...props}
      style={[styles.notice, { backgroundColor: colors.card, borderColor: colors.border }, style]}>
      <View style={styles.icon} aria-hidden>
        <Icon
          as={icon}
          size={18}
          color={iconColor ?? (error ? colors.destructiveForeground : colors.cardForeground)}
        />
      </View>
      <ErrorContext.Provider value={error}>
        <View style={styles.copy}>{children}</View>
      </ErrorContext.Provider>
    </View>
  );
}

export function AlertTitle({ style, ...props }: React.ComponentProps<typeof Text>) {
  const { colors } = useTheme();
  const color = useContext(ErrorContext) ? colors.destructiveForeground : colors.cardForeground;
  return <Text {...props} style={[typeScale.sm, styles.title, { color }, style]} />;
}

export function AlertDescription({ style, ...props }: React.ComponentProps<typeof Text>) {
  const { colors } = useTheme();
  const color = useContext(ErrorContext) ? colors.destructiveForeground : colors.mutedForeground;
  return <Text {...props} style={[typeScale.sm, { color }, style]} />;
}
