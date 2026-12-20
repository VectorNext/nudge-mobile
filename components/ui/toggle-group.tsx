import * as ToggleGroupPrimitive from '@rn-primitives/toggle-group';
import { createContext, useContext } from 'react';
import { StyleSheet } from 'react-native';

import type { ValidationProps } from '@/components/ui/input';
import { TextStyleContext } from '@/components/ui/text';
import { ToggleIcon, useToggle, type ToggleVariants } from '@/components/ui/toggle';
import { radius, spacing } from '@/lib/theme';

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderRadius: radius.md,
  },
  separated: { gap: spacing.sm },
  pill: { flexShrink: 0, borderRadius: radius.full, minWidth: 48 },
  segment: { flex: 1, minWidth: 48, borderRadius: 0 },
  first: { borderTopStartRadius: radius.md, borderBottomStartRadius: radius.md },
  last: { borderTopEndRadius: radius.md, borderBottomEndRadius: radius.md },
  joined: { borderStartWidth: 0 },
});

type ToggleGroupStyle = ToggleVariants & {
  /**
   * Draws each item as its own pill with a gap between them, for a row of
   * filters that scrolls. Without it the items join into one segmented control.
   */
  separated?: boolean;
};

const ToggleGroupContext = createContext<ToggleGroupStyle | null>(null);

export function ToggleGroup({
  style,
  variant,
  size,
  separated = false,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & ToggleGroupStyle) {
  return (
    <ToggleGroupPrimitive.Root
      style={StyleSheet.flatten([styles.group, separated && styles.separated, style])}
      {...props}>
      <ToggleGroupContext.Provider value={{ variant, size, separated }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function useToggleGroupContext() {
  const context = useContext(ToggleGroupContext);
  if (context === null) {
    throw new Error(
      'ToggleGroup compound components cannot be rendered outside the ToggleGroup component'
    );
  }
  return context;
}

export function ToggleGroupItem({
  variant,
  size,
  isFirst,
  isLast,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
  ToggleVariants &
  ValidationProps & {
    isFirst?: boolean;
    isLast?: boolean;
  }) {
  const context = useToggleGroupContext();
  const { value, disabled } = ToggleGroupPrimitive.useRootContext();
  const selected = ToggleGroupPrimitive.utils.getIsSelected(value, props.value);
  const variants = { variant: context.variant ?? variant, size: context.size ?? size };
  const { control, textStyle, hitSlop } = useToggle(
    { ...props, disabled: disabled || props.disabled },
    selected,
    variants,
    context.separated
      ? styles.pill
      : [
          styles.segment,
          isFirst && styles.first,
          isLast && styles.last,
          variants.variant === 'outline' && !isFirst && styles.joined,
        ]
  );

  return (
    <TextStyleContext.Provider value={textStyle}>
      <ToggleGroupPrimitive.Item
        hitSlop={{ top: hitSlop, bottom: hitSlop }}
        {...props}
        {...control}
      />
    </TextStyleContext.Provider>
  );
}

export { ToggleIcon as ToggleGroupIcon };
