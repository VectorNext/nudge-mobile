import type { LucideIcon } from 'lucide-react-native';
import { createContext, useContext } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

type AlertVariant = 'default' | 'destructive' | 'info';

type AlertProps = React.ComponentProps<typeof View> & {
  icon: LucideIcon;
  iconColor?: string;
  variant?: AlertVariant;
};
const AlertContext = createContext<AlertVariant>('default');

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

/** Mix a theme colour over what is behind it. */
function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Use role="none" for standing notices that shouldn't interrupt a screen reader. */
export function Alert({
  icon,
  iconColor,
  variant = 'default',
  children,
  style,
  ...props
}: AlertProps) {
  const { colors } = useTheme();
  const error = variant === 'destructive';
  const info = variant === 'info';

  return (
    <View
      role="alert"
      {...props}
      style={[
        styles.notice,
        {
          backgroundColor: info ? withAlpha(colors.primary, 0.05) : colors.card,
          borderColor: info ? withAlpha(colors.primary, 0.15) : colors.border,
        },
        style,
      ]}>
      <View style={styles.icon} aria-hidden>
        <Icon
          as={icon}
          size={18}
          color={
            iconColor ??
            (error ? colors.destructiveForeground : info ? colors.primary : colors.cardForeground)
          }
        />
      </View>
      <AlertContext.Provider value={variant}>
        <View style={styles.copy}>{children}</View>
      </AlertContext.Provider>
    </View>
  );
}

export function AlertTitle({ style, ...props }: React.ComponentProps<typeof Text>) {
  const { colors } = useTheme();
  const variant = useContext(AlertContext);
  const color =
    variant === 'destructive'
      ? colors.destructiveForeground
      : variant === 'info'
        ? colors.foreground
        : colors.cardForeground;
  return <Text {...props} style={[typeScale.sm, styles.title, { color }, style]} />;
}

export function AlertDescription({ style, ...props }: React.ComponentProps<typeof Text>) {
  const { colors } = useTheme();
  const variant = useContext(AlertContext);
  const color =
    variant === 'destructive'
      ? colors.destructiveForeground
      : variant === 'info'
        ? colors.foreground
        : colors.mutedForeground;
  return <Text {...props} style={[typeScale.sm, { color }, style]} />;
}
