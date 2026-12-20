import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import * as React from 'react';
import { Pressable, View } from 'react-native';

/**
 * A control with its visible label, as one target.
 *
 * A screen reader meets one element: the control, named by the label. The
 * visible words are hidden from it so they are not read a second time, and the
 * row passes a tap on the words to the control. Each row is at least 48 tall.
 */
const ROW_CLASS = 'min-h-12 flex-row items-center gap-3 py-2 active:opacity-70';

const RadioSelectContext = React.createContext<(value: string) => void>(() => {});

/** A `RadioGroup` whose choices are `RadioOption` rows. */
function RadioOptions({
  onValueChange,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroup>) {
  return (
    <RadioSelectContext.Provider value={onValueChange}>
      <RadioGroup onValueChange={onValueChange} {...props}>
        {children}
      </RadioGroup>
    </RadioSelectContext.Provider>
  );
}

/** One choice inside `RadioOptions`. */
function RadioOption({ value, label }: { value: string; label: string }) {
  const select = React.useContext(RadioSelectContext);

  return (
    <Pressable accessible={false} onPress={() => select(value)} className={ROW_CLASS}>
      <RadioGroupItem value={value} aria-label={label} />
      <View aria-hidden className="flex-1">
        <Text>{label}</Text>
      </View>
    </Pressable>
  );
}

function CheckboxOption({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <Pressable
      accessible={false}
      onPress={() => onCheckedChange(!checked)}
      className={ROW_CLASS}>
      <Checkbox checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
      <View aria-hidden className="flex-1">
        <Text>{label}</Text>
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
}: {
  label: string;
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
      onPress={() => onCheckedChange(!checked)}
      className="min-h-12 flex-row items-center gap-4 py-2 active:opacity-70">
      <View aria-hidden className="flex-1 gap-0.5">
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
