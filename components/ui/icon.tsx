import type { LucideIcon, LucideProps } from 'lucide-react-native';
import { useContext } from 'react';

import { TextStyleContext } from '@/components/ui/text';
import { useTheme } from '@/lib/theme';

export function Icon({ as: Symbol, size = 14, color, ...props }: LucideProps & { as: LucideIcon }) {
  const { colors } = useTheme();
  const label = useContext(TextStyleContext);
  return <Symbol size={size} color={color ?? label?.color ?? colors.foreground} {...props} />;
}
