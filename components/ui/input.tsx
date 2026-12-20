import { cn } from '@/lib/utils';
import { Platform, TextInput } from 'react-native';

/**
 * At least 48 tall, and taller when the phone's text size is large. Give it an
 * `accessibilityLabel` when no visible label is tied to it. A placeholder is
 * not a label. The border is the muted text colour, not the portal's input
 * colour, because the edge of a control needs 3:1 against what is behind it.
 */
function Input({
  className,
  ...props
}: React.ComponentProps<typeof TextInput> & React.RefAttributes<TextInput>) {
  return (
    <TextInput
      className={cn(
        'dark:bg-input/30 border-muted-foreground bg-card text-foreground flex min-h-12 w-full min-w-0 flex-row items-center rounded-lg border px-3 py-2 text-base font-normal leading-5 shadow-sm shadow-black/5',
        props.editable === false &&
          cn(
            'opacity-50',
            Platform.select({ web: 'disabled:pointer-events-none disabled:cursor-not-allowed' })
          ),
        Platform.select({
          web: cn(
            'placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground outline-none transition-[color,box-shadow]',
            'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
            'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive'
          ),
          native: 'placeholder:text-muted-foreground',
        }),
        className
      )}
      {...props}
    />
  );
}

export { Input };
