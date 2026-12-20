import { cn } from '@/lib/utils';
import * as SwitchPrimitives from '@rn-primitives/switch';
import { Platform } from 'react-native';

/**
 * Sized like a native switch: 56 by 32, reaching 48 tall with the hit slop.
 * Give it an `accessibilityLabel`, or use `SwitchRow`. The thumb's position
 * shows the state, so it does not depend on colour, and both tracks are dark
 * enough to be seen against a card.
 */
function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitives.Root>) {
  return (
    <SwitchPrimitives.Root
      className={cn(
        'flex h-8 w-14 shrink-0 flex-row items-center rounded-full border border-transparent px-0.5 shadow-sm shadow-black/5',
        Platform.select({
          web: 'focus-visible:border-ring focus-visible:ring-ring/50 peer inline-flex outline-none transition-all focus-visible:ring-[3px] disabled:cursor-not-allowed',
        }),
        props.checked ? 'bg-primary' : 'bg-muted-foreground',
        props.disabled && 'opacity-50',
        className
      )}
      hitSlop={8}
      {...props}>
      <SwitchPrimitives.Thumb
        className={cn(
          'bg-background size-7 rounded-full transition-transform',
          Platform.select({
            web: 'pointer-events-none block ring-0',
          }),
          props.checked ? 'translate-x-[22px]' : 'translate-x-0'
        )}
      />
    </SwitchPrimitives.Root>
  );
}

export { Switch };
