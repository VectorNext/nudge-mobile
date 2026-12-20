import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

/**
 * What a screen shows when it has nothing to list, with the next step as
 * children. The icon is decoration.
 */
function Empty({
  icon,
  title,
  description,
  className,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <View className={cn('items-center gap-4 px-6 py-10', className)}>
      <View aria-hidden className="bg-accent size-16 items-center justify-center rounded-full">
        <Icon as={icon} size={28} className="text-primary" />
      </View>
      <View className="items-center gap-1.5">
        <Text variant="h3" className="text-center">
          {title}
        </Text>
        {description ? (
          <Text className="text-muted-foreground text-center">{description}</Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export { Empty };
