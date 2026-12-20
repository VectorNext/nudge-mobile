import { Icon } from '@/components/ui/icon';
import { TextClassContext } from '@/components/ui/text';
import {
  PRESSED_CLASS,
  pressedWebClass,
  toggleTextClass,
  toggleVariants,
} from '@/components/ui/toggle';
import { cn } from '@/lib/utils';
import * as ToggleGroupPrimitive from '@rn-primitives/toggle-group';
import type { VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform } from 'react-native';

type ToggleGroupStyle = VariantProps<typeof toggleVariants> & {
  /**
   * Draws each item as its own pill with a gap between them, for a row of
   * filters that scrolls. Without it the items join into one segmented control.
   */
  separated?: boolean;
};

const ToggleGroupContext = React.createContext<ToggleGroupStyle | null>(null);

function ToggleGroup({
  className,
  variant,
  size,
  separated = false,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & ToggleGroupStyle) {
  return (
    <ToggleGroupPrimitive.Root
      className={cn(
        'flex flex-row items-center rounded-md shadow-none',
        separated && 'gap-2',
        Platform.select({ web: 'w-fit' }),
        className
      )}
      {...props}>
      <ToggleGroupContext.Provider value={{ variant, size, separated }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function useToggleGroupContext() {
  const context = React.useContext(ToggleGroupContext);
  if (context === null) {
    throw new Error(
      'ToggleGroup compound components cannot be rendered outside the ToggleGroup component'
    );
  }
  return context;
}

/** Brings a 44 tall item up to the 48 dp target on Android. */
const ITEM_HIT_SLOP = { top: 2, bottom: 2 };

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  isFirst,
  isLast,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants> & {
    isFirst?: boolean;
    isLast?: boolean;
  }) {
  const context = useToggleGroupContext();
  const { value } = ToggleGroupPrimitive.useRootContext();
  const selected = ToggleGroupPrimitive.utils.getIsSelected(value, props.value);
  const outlined = context.variant === 'outline' || variant === 'outline';

  return (
    <TextClassContext.Provider value={toggleTextClass(selected)}>
      <ToggleGroupPrimitive.Item
        className={cn(
          toggleVariants({
            variant: context.variant || variant,
            size: context.size || size,
          }),
          props.disabled && 'opacity-50',
          selected && cn(PRESSED_CLASS, pressedWebClass),
          'shrink-0 shadow-none',
          context.separated
            ? 'rounded-full'
            : cn(
                'min-w-0 flex-1 rounded-none',
                isFirst && 'rounded-l-md',
                isLast && 'rounded-r-md',
                outlined && 'border-l-0',
                outlined && isFirst && 'border-l'
              ),
          Platform.select({
            web: 'focus:z-10 focus-visible:z-10',
          }),
          className
        )}
        hitSlop={ITEM_HIT_SLOP}
        {...props}>
        {children}
      </ToggleGroupPrimitive.Item>
    </TextClassContext.Provider>
  );
}

function ToggleGroupIcon({ className, ...props }: React.ComponentProps<typeof Icon>) {
  const textClass = React.useContext(TextClassContext);
  return <Icon className={cn('size-4 shrink-0', textClass, className)} {...props} />;
}

export { ToggleGroup, ToggleGroupIcon, ToggleGroupItem };
