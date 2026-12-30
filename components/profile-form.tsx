import { ChevronDown } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ErrorNotice } from '@/components/states';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import {
  ApiError,
  type SubscriberGender,
  type SubscriberProfile,
  type SubscriberProfileUpdate,
  type SubscriberRegion,
} from '@/lib/api/types';
import { birthYears, yearTypingAllowed, yearsMatching } from '@/lib/birth-year';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const POSTCODE = /^[0-9]{4}$/;

const GENDERS: { value: SubscriberGender; label: string }[] = [
  { value: 'woman', label: 'Woman' },
  { value: 'man', label: 'Man' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'different_term', label: 'Different term' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const STATES: { value: SubscriberRegion; label: string }[] = [
  { value: 'AU-NSW', label: 'New South Wales' },
  { value: 'AU-VIC', label: 'Victoria' },
  { value: 'AU-QLD', label: 'Queensland' },
  { value: 'AU-SA', label: 'South Australia' },
  { value: 'AU-WA', label: 'Western Australia' },
  { value: 'AU-TAS', label: 'Tasmania' },
  { value: 'AU-NT', label: 'Northern Territory' },
  { value: 'AU-ACT', label: 'Australian Capital Territory' },
];

const EMPTY: SubscriberProfile = {
  postcode: null,
  birth_year: null,
  gender: null,
  region_code: null,
};

function labelFor<T extends string>(
  choices: { value: T; label: string }[],
  value: T | null
): string | null {
  return choices.find((choice) => choice.value === value)?.label ?? null;
}

function FieldLabel({
  labelId,
  label,
  clearLabel,
  disabled,
  onClear,
}: {
  labelId: string;
  label: string;
  clearLabel: string;
  disabled: boolean;
  onClear?: () => void;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.labelRow}>
      <Text nativeID={labelId} variant="h4" aria-level={2} style={styles.label}>
        {label}
      </Text>
      {onClear === undefined ? null : (
        <Pressable
          role="button"
          disabled={disabled}
          accessibilityLabel={clearLabel}
          hitSlop={12}
          onPress={onClear}
          style={({ pressed }) => pressed && styles.clearPressed}>
          <Text style={[styles.clear, { color: colors.primary }]}>Clear</Text>
        </Pressable>
      )}
    </View>
  );
}

/** A labelled menu of choices. The closed control shows the chosen label, or a prompt. */
function ChoiceMenu<T extends string>({
  labelId,
  label,
  placeholder,
  value,
  choices,
  disabled,
  invalid = false,
  scroll = false,
  onChange,
}: {
  labelId: string;
  label: string;
  placeholder: string;
  value: T | null;
  choices: { value: T; label: string }[];
  disabled: boolean;
  invalid?: boolean;
  scroll?: boolean;
  onChange: (value: T) => void;
}) {
  const { colors, scheme } = useTheme();
  const chosen = labelFor(choices, value);

  const items = choices.map((choice) => (
    <DropdownMenuItem key={choice.value} onPress={() => onChange(choice.value)}>
      <Text>{choice.label}</Text>
    </DropdownMenuItem>
  ));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          aria-labelledby={labelId}
          aria-invalid={invalid}
          accessibilityLabel={chosen === null ? label : `${label}, ${chosen}`}
          style={[
            styles.menuTrigger,
            !invalid && {
              backgroundColor: scheme === 'dark' ? `${colors.input}4d` : colors.card,
              borderColor: colors.mutedForeground,
            },
          ]}>
          <Text style={styles.menuValue}>{chosen ?? placeholder}</Text>
          <Icon as={ChevronDown} size={20} color={colors.mutedForeground} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={spacing.sm} style={styles.menu}>
        {scroll ? (
          <ScrollView keyboardShouldPersistTaps="handled" style={styles.menuList}>
            {items}
          </ScrollView>
        ) : (
          items
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * A year of birth can be typed or chosen. The list filters to years that start
 * with the typed digits, and only digits that can still become a year in range
 * are kept.
 */
function YearField({
  labelId,
  value,
  disabled,
  invalid,
  onChange,
}: {
  labelId: string;
  value: string;
  disabled: boolean;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  const { colors, scheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const years = birthYears();
  const matched = yearsMatching(value, years);
  const choices =
    value !== '' && matched.length === 0 && !years.includes(Number(value))
      ? [Number(value), ...years]
      : matched;

  const cancelClose = () => {
    if (closeTimer.current !== null) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => cancelClose, []);

  return (
    <View style={styles.yearField}>
      <View
        style={[
          styles.yearControl,
          {
            backgroundColor: scheme === 'dark' ? `${colors.input}4d` : colors.card,
            borderColor: invalid
              ? colors.destructiveForeground
              : focused
                ? colors.ring
                : colors.mutedForeground,
          },
          focused && styles.yearFocused,
          focused && { outlineColor: colors.ring },
        ]}>
        <Input
          aria-labelledby={labelId}
          aria-invalid={invalid}
          accessibilityLabel="Year of birth"
          accessibilityRole="combobox"
          accessibilityState={{ expanded: open, disabled }}
          autoComplete="birthdate-year"
          editable={!disabled}
          inputMode="numeric"
          keyboardType="number-pad"
          maxLength={4}
          placeholder="Type or choose a year"
          value={value}
          onBlur={() => {
            setFocused(false);
            cancelClose();
            closeTimer.current = setTimeout(() => setOpen(false), 200);
          }}
          onChangeText={(typed) => {
            const next = typed.replace(/[^0-9]/g, '').slice(0, 4);

            if (!yearTypingAllowed(next, years) && !value.startsWith(next)) {
              return;
            }

            onChange(next);
            setOpen(true);
          }}
          onFocus={() => {
            cancelClose();
            setFocused(true);
            setOpen(true);
          }}
          style={styles.yearInput}
        />
        <Pressable
          role="button"
          disabled={disabled}
          accessibilityLabel={open ? 'Hide years of birth' : 'Show years of birth'}
          accessibilityState={{ expanded: open, disabled }}
          onPress={() => {
            cancelClose();
            setOpen((wasOpen) => !wasOpen);
          }}
          style={styles.yearToggle}>
          <Icon as={ChevronDown} size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>
      {open ? (
        <View
          style={[
            styles.yearList,
            { backgroundColor: colors.popover, borderColor: colors.border },
          ]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            style={styles.menuList}>
            {choices.map((choice) => {
              const label = String(choice);
              const selected = label === value;

              return (
                <Pressable
                  key={label}
                  role="button"
                  accessibilityLabel={label}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    cancelClose();
                    onChange(label);
                    setOpen(false);
                  }}
                  style={({ pressed }) => [
                    styles.yearOption,
                    (pressed || selected) && { backgroundColor: colors.accent },
                  ]}>
                  <Text style={selected ? { color: colors.accentForeground } : undefined}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Optional profile fields. Saving and clearing go through the API. Skip, when
 * shown, sends nothing. A first-run save sends only the fields that have a
 * value. Settings sends every field, so a blank one is cleared.
 */
export function ProfileForm({
  initialProfile,
  saveLabel,
  skipLabel,
  allowClear = false,
  onSaved,
  onSkip,
}: {
  initialProfile: SubscriberProfile | null;
  saveLabel: string;
  skipLabel?: string;
  allowClear?: boolean;
  onSaved: (profile: SubscriberProfile) => void;
  onSkip?: () => void;
}) {
  const { colors } = useTheme();
  const starting = initialProfile ?? EMPTY;
  const [postcode, setPostcode] = useState(starting.postcode ?? '');
  const [year, setYear] = useState(starting.birth_year === null ? '' : String(starting.birth_year));
  const [gender, setGender] = useState<SubscriberGender | null>(starting.gender);
  const [region, setRegion] = useState<SubscriberRegion | null>(starting.region_code);
  const [errors, setErrors] = useState<{ postcode?: string; year?: string }>({});
  const [failure, setFailure] = useState<ApiError | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async (change: SubscriberProfileUpdate | null): Promise<boolean> => {
    setFailure(null);

    if (change === null) {
      onSaved(starting);

      return true;
    }

    setSaving(true);

    try {
      const profile = await api.updateProfile(change);
      onSaved(profile);

      return true;
    } catch (error) {
      setFailure(
        error instanceof ApiError
          ? error
          : new ApiError('unexpected', 'The profile was not saved. Try again.')
      );

      return false;
    } finally {
      setSaving(false);
    }
  };

  const submit = () => {
    const nextErrors: { postcode?: string; year?: string } = {};

    if (postcode !== '' && !POSTCODE.test(postcode)) {
      nextErrors.postcode = 'Enter a four-digit postcode.';
    }

    if (year !== '' && !birthYears().includes(Number(year))) {
      nextErrors.year = 'Enter a year of birth.';
    }

    setErrors(nextErrors);

    if (nextErrors.postcode !== undefined || nextErrors.year !== undefined) {
      return;
    }

    if (allowClear) {
      void save({
        postcode: postcode === '' ? null : postcode,
        birth_year: year === '' ? null : Number(year),
        gender,
        region_code: region,
      });

      return;
    }

    const change: SubscriberProfileUpdate = {};

    if (postcode !== '') {
      change.postcode = postcode;
    }

    if (year !== '') {
      change.birth_year = Number(year);
    }

    if (gender !== null) {
      change.gender = gender;
    }

    if (region !== null) {
      change.region_code = region;
    }

    if (Object.keys(change).length === 0) {
      void save(null);

      return;
    }

    void save(change);
  };

  const clear = async (field: keyof SubscriberProfileUpdate) => {
    const cleared = await save({ [field]: null });

    if (!cleared) {
      return;
    }

    if (field === 'postcode') {
      setPostcode('');
    }

    if (field === 'birth_year') {
      setYear('');
    }

    if (field === 'gender') {
      setGender(null);
    }

    if (field === 'region_code') {
      setRegion(null);
    }
  };

  return (
    <View style={styles.form}>
      <Text variant="muted">
        <Text variant="muted" style={styles.optional}>
          These details are optional.
        </Text>{' '}
        They can be used to send more relevant nudges. Organisations never know who you are.
      </Text>
      <View style={styles.field}>
        <FieldLabel
          labelId="state-label"
          label="State"
          clearLabel="Clear state"
          disabled={saving}
          onClear={
            region === null
              ? undefined
              : () => {
                  if (allowClear && starting.region_code !== null) {
                    void clear('region_code');

                    return;
                  }

                  setRegion(null);
                }
          }
        />
        <ChoiceMenu
          labelId="state-label"
          label="State"
          placeholder="Choose a state"
          value={region}
          choices={STATES}
          disabled={saving}
          onChange={setRegion}
        />
      </View>
      <View style={styles.field}>
        <FieldLabel
          labelId="postcode-label"
          label="Postcode"
          clearLabel="Clear postcode"
          disabled={saving}
          onClear={
            allowClear && starting.postcode !== null ? () => void clear('postcode') : undefined
          }
        />
        <Input
          aria-labelledby="postcode-label"
          aria-invalid={errors.postcode !== undefined}
          accessibilityLabel="Postcode"
          autoComplete="postal-code"
          inputMode="numeric"
          keyboardType="number-pad"
          maxLength={4}
          value={postcode}
          onChangeText={(value) => {
            setPostcode(value.replace(/[^0-9]/g, ''));
            setErrors((before) => ({ ...before, postcode: undefined }));
          }}
        />
        {errors.postcode === undefined ? null : (
          <Text role="alert" style={{ color: colors.destructiveForeground }}>
            {errors.postcode}
          </Text>
        )}
      </View>
      <View style={styles.field}>
        <FieldLabel
          labelId="year-label"
          label="Year of birth"
          clearLabel="Clear year of birth"
          disabled={saving}
          onClear={
            allowClear && starting.birth_year !== null
              ? () => void clear('birth_year')
              : undefined
          }
        />
        <YearField
          labelId="year-label"
          value={year}
          disabled={saving}
          invalid={errors.year !== undefined}
          onChange={(value) => {
            setYear(value);
            setErrors((before) => ({ ...before, year: undefined }));
          }}
        />
        {errors.year === undefined ? null : (
          <Text role="alert" style={{ color: colors.destructiveForeground }}>
            {errors.year}
          </Text>
        )}
      </View>
      <View style={styles.field}>
        <FieldLabel
          labelId="gender-label"
          label="Gender"
          clearLabel="Clear gender"
          disabled={saving}
          onClear={
            gender === null
              ? undefined
              : () => {
                  if (allowClear && starting.gender !== null) {
                    void clear('gender');

                    return;
                  }

                  setGender(null);
                }
          }
        />
        <ChoiceMenu
          labelId="gender-label"
          label="Gender"
          placeholder="Choose a gender"
          value={gender}
          choices={GENDERS}
          disabled={saving}
          onChange={setGender}
        />
        <Text variant="muted">Prefer not to say is stored, and organisations cannot target it.</Text>
      </View>
      {failure === null ? null : <ErrorNotice error={failure} action="The profile was not saved" />}
      <View style={styles.actions}>
        <Button size="lg" disabled={saving} aria-busy={saving} onPress={submit}>
          <Text>{saving ? 'Saving…' : saveLabel}</Text>
        </Button>
        {skipLabel === undefined || onSkip === undefined ? null : (
          <Button variant="outline" disabled={saving} onPress={onSkip}>
            <Text>{skipLabel}</Text>
          </Button>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  actions: { gap: spacing.sm },
  field: { gap: spacing.sm },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: { flex: 1 },
  clear: {
    ...typeScale.xs,
    fontFamily: FONT_FAMILY.semibold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  clearPressed: { opacity: 0.7 },
  optional: { fontFamily: FONT_FAMILY.semibold },
  menuTrigger: { justifyContent: 'space-between', alignSelf: 'stretch' },
  menuValue: { flex: 1, textAlign: 'left' },
  menu: { width: '100%', maxWidth: 360 },
  menuList: { maxHeight: 288 },
  yearField: { gap: spacing.xs },
  yearControl: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  yearFocused: { outlineWidth: 2, outlineOffset: 2, outlineStyle: 'solid' },
  yearInput: {
    flex: 1,
    borderWidth: 0,
    backgroundColor: 'transparent',
    boxShadow: 'none',
    outlineWidth: 0,
  },
  yearToggle: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  yearList: {
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.xs,
  },
  yearOption: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
});
