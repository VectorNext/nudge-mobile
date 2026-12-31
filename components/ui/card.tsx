import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { radius, spacing, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  frame: { borderRadius: radius.xl, borderWidth: 1, paddingVertical: spacing.lg },
  sections: { gap: spacing.lg },
  inset: { paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md },
  header: { gap: spacing.xs },
  title: { fontFamily: FONT_FAMILY.semibold, flexShrink: 1 },
  footer: { flexDirection: 'row', alignItems: 'center' },
});

/** The portal paints a hovered link row with accent at half strength. */
function pressedFill(hex: string): string {
  const value = hex.replace('#', '');
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, 0.5)`;
}

type ViewProps = React.ComponentProps<typeof View>;

export function Card({ style, ...props }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      {...props}
      style={[
        styles.frame,
        styles.sections,
        { backgroundColor: colors.card, borderColor: colors.border },
        style,
      ]}
    />
  );
}

/** A card that acts as one link. Forward the router's ref, events and accessibility props. */
export function CardRow({ style, ...props }: React.ComponentProps<typeof Pressable>) {
  const { colors } = useTheme();
  return (
    <Pressable
      {...props}
      style={(state) => [
        styles.frame,
        styles.inset,
        styles.row,
        {
          backgroundColor: state.pressed ? pressedFill(colors.accent) : colors.card,
          borderColor: colors.border,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
    />
  );
}

export function CardHeader({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.inset, styles.header, style]} />;
}

export function CardTitle({ style, ...props }: React.ComponentProps<typeof Text>) {
  const { colors } = useTheme();
  return (
    <Text
      role="heading"
      aria-level={2}
      {...props}
      style={[styles.title, { color: colors.cardForeground }, style]}
    />
  );
}

export function CardDescription(props: React.ComponentProps<typeof Text>) {
  return <Text variant="muted" {...props} />;
}

export function CardContent({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.inset, style]} />;
}

export function CardFooter({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.inset, styles.footer, style]} />;
}
