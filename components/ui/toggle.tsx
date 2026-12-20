import { Icon } from '@/components/ui/icon';
import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import * as TogglePrimitive from '@rn-primitives/toggle';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform } from 'react-native';

/**
 * A pressed toggle is filled with the primary colour. The portal's pale accent
 * is too close to the page behind it to show which one is chosen.
 */
const toggleVariants = cva(
  cn(
    'active:bg-muted group flex flex-row items-center justify-center gap-2 rounded-md',
    Platform.select({
      web: 'hover:bg-muted focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive inline-flex cursor-default outline-none transition-[color,box-shadow] focus-visible:ring-[3px] disabled:pointer-events-none [&_svg]:pointer-events-none',
    })
  ),
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: cn(
          'border-muted-foreground active:bg-accent bg-card border',
          Platform.select({
            web: 'hover:bg-accent',
          })
        ),
      },
      size: {
        default: 'min-h-11 min-w-11 px-4 py-2',
        sm: 'min-h-9 min-w-9 px-3 py-1.5',
        lg: 'min-h-12 min-w-12 px-5 py-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const PRESSED_CLASS = 'bg-primary border-primary active:bg-primary/90';

const pressedWebClass = Platform.select({ web: 'hover:bg-primary/90' });

function toggleTextClass(pressed: boolean) {
  return cn(
    'text-sm font-medium',
    pressed ? 'text-primary-foreground' : 'text-foreground'
  );
}

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TextClassContext.Provider value={toggleTextClass(props.pressed)}>
      <TogglePrimitive.Root
        className={cn(
          toggleVariants({ variant, size }),
          props.disabled && 'opacity-50',
          props.pressed && cn(PRESSED_CLASS, pressedWebClass),
          className
        )}
        {...props}
      />
    </TextClassContext.Provider>
  );
}

function ToggleIcon({ className, ...props }: React.ComponentProps<typeof Icon>) {
  const textClass = React.useContext(TextClassContext);
  return <Icon className={cn('size-4 shrink-0', textClass, className)} {...props} />;
}

export { PRESSED_CLASS, Toggle, ToggleIcon, pressedWebClass, toggleTextClass, toggleVariants };
