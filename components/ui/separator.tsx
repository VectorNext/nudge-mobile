import * as SeparatorPrimitive from '@rn-primitives/separator';
import { StyleSheet } from 'react-native';

import { useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  horizontal: { height: 1, width: '100%', flexShrink: 0 },
  vertical: { height: '100%', width: 1, flexShrink: 0 },
});

export function Separator({
  style,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  const { colors } = useTheme();
  return (
    <SeparatorPrimitive.Root
      decorative={decorative}
      orientation={orientation}
      {...props}
      style={[styles[orientation], { backgroundColor: colors.border }, style]}
    />
  );
}
