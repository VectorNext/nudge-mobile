import { Slot } from '@rn-primitives/slot';
import { StyleSheet, View } from 'react-native';

import { TextStyleContext } from '@/components/ui/text';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

export type BadgeProps = React.ComponentProps<typeof View> & {
  variant?: 'default' | 'secondary' | 'outline' | 'destructive' | 'success';
  asChild?: boolean;
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    gap: spacing.xs,
    paddingHorizontal: 10,
    paddingVertical: spacing.xxs,
  },
  outlined: { borderWidth: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
});

export function Badge({ variant = 'default', asChild, style, ...props }: BadgeProps) {
  const { colors } = useTheme();
  const Component = asChild ? Slot : View;
  const [backgroundColor, color] = {
    default: [colors.primary, colors.primaryForeground],
    secondary: [colors.secondary, colors.secondaryForeground],
    outline: [colors.card, colors.mutedForeground],
    destructive: [colors.destructive, '#ffffff'],
    success: [colors.success, colors.successForeground],
  }[variant];
  return (
    <TextStyleContext.Provider value={{ ...typeScale.xs, fontFamily: FONT_FAMILY.medium, color }}>
      <Component
        {...props}
        style={[
          styles.pill,
          { backgroundColor, borderColor: colors.border },
          variant === 'outline' && styles.outlined,
          style,
        ]}
      />
    </TextStyleContext.Provider>
  );
}
