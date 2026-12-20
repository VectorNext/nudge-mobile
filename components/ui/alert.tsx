import { Icon } from '@/components/ui/icon';
import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

/**
 * A callout. It has `role="alert"`, so a screen reader announces it when it
 * appears. That suits an error. For a notice that is always on the screen,
 * pass `role="none"` so it is read in order and not interrupted with.
 *
 * Red text is `destructive-foreground`. `destructive` is a fill, and in the
 * dark theme it is too dark to read as text.
 */
function Alert({
  className,
  variant,
  children,
  icon,
  iconClassName,
  ...props
}: React.ComponentProps<typeof View> &
  React.RefAttributes<View> & {
    icon: LucideIcon;
    variant?: 'default' | 'destructive';
    iconClassName?: string;
  }) {
  return (
    <TextClassContext.Provider
      value={cn(
        'text-foreground text-sm',
        variant === 'destructive' && 'text-destructive-foreground'
      )}>
      <View
        role="alert"
        className={cn(
          'bg-card border-border w-full flex-row gap-3 rounded-lg border px-4 py-3',
          className
        )}
        {...props}>
        <View className="pt-0.5" aria-hidden>
          <Icon
            as={icon}
            size={18}
            className={cn(variant === 'destructive' && 'text-destructive-foreground', iconClassName)}
          />
        </View>
        <View className="flex-1 gap-1">{children}</View>
      </View>
    </TextClassContext.Provider>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn('font-medium', className)} {...props} />;
}

function AlertDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  const textClass = React.useContext(TextClassContext);
  return (
    <Text
      className={cn(
        'text-muted-foreground text-sm',
        textClass?.includes('text-destructive-foreground') && 'text-destructive-foreground',
        className
      )}
      {...props}
    />
  );
}

export { Alert, AlertDescription, AlertTitle };
