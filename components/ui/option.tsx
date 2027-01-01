import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { spacing } from '@/lib/theme';

/**
 * A control with its visible label, as one target.
 *
 * A screen reader meets one element: the control, named by the label. The
 * visible words are hidden from it so they are not read a second time, and the
 * row passes a tap on the words to the control. Each row is at least 48 tall.
 */
const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  switchRow: { gap: spacing.lg },
  pressed: { opacity: 0.7 },
  label: { flex: 1 },
  switchLabel: { flex: 1, gap: spacing.xxs },
});

type RowProps = { label: string; style?: StyleProp<ViewStyle> };
const RadioSelectContext = createContext<((value: string) => void) | undefined>(undefined);

/** A `RadioGroup` whose choices are `RadioOption` rows. */
function RadioOptions({
  onValueChange,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroup>) {
  return (
    <RadioSelectContext.Provider value={props.disabled ? undefined : onValueChange}>
      <RadioGroup onValueChange={onValueChange} {...props}>
        {children}
      </RadioGroup>
    </RadioSelectContext.Provider>
  );
}

/** One choice inside `RadioOptions`. */
function RadioOption({ value, label, style }: RowProps & { value: string }) {
  const select = useContext(RadioSelectContext);

  return (
    <Pressable
      accessible={false}
      tabIndex={-1}
      disabled={!select}
      onPress={() => select?.(value)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, style]}>
      <RadioGroupItem value={value} aria-label={label} />
      <View aria-hidden style={styles.label}>
        <Text>{label}</Text>
      </View>
    </Pressable>
  );
}

function CheckboxOption({
  label,
  description,
  checked,
  onCheckedChange,
  style,
}: RowProps & {
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <Pressable
      accessible={false}
      tabIndex={-1}
      onPress={() => onCheckedChange(!checked)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, style]}>
      <Checkbox
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={description ? `${label}. ${description}` : label}
      />
      <View aria-hidden style={styles.label}>
        <Text>{label}</Text>
        {description ? <Text variant="muted">{description}</Text> : null}
      </View>
    </Pressable>
  );
}

function SwitchRow({
  label,
  accessibilityLabel,
  description,
  checked,
  onCheckedChange,
  style,
}: RowProps & {
  /**
   * A longer name for a screen reader, when the same label appears more than
   * once on a screen. It must contain the visible label.
   */
  accessibilityLabel?: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <Pressable
      accessible={false}
      tabIndex={-1}
      onPress={() => onCheckedChange(!checked)}
      style={({ pressed }) => [styles.row, styles.switchRow, pressed && styles.pressed, style]}>
      <View aria-hidden style={styles.switchLabel}>
        <Text>{label}</Text>
        {description ? <Text variant="muted">{description}</Text> : null}
      </View>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        aria-label={accessibilityLabel ?? label}
        accessibilityHint={description}
      />
    </Pressable>
  );
}

export { CheckboxOption, RadioOption, RadioOptions, SwitchRow };
