import { cn } from '@/lib/utils';
import { Platform, View } from 'react-native';

/**
 * A still placeholder on a phone. A pulse there would not follow the phone's
 * reduce motion setting. On the web it pulses unless reduced motion is asked for.
 */
function Skeleton({
  className,
  ...props
}: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return (
    <View
      className={cn(
        'bg-accent rounded-md',
        Platform.select({ web: 'animate-pulse motion-reduce:animate-none' }),
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
