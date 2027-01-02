import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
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
import { birthYearBounds, isBirthYear } from '@/lib/birth-year';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const POSTCODE = /^[0-9]{4}$/;

const GENDERS: { value: SubscriberGender; label: string }[] = [
  { value: 'woman', label: 'Woman' },
  { value: 'man', label: 'Man' },
  { value: 'non_binary', label: 'Non-binary' },
  { value: 'different_term', label: 'Other' },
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
  required = false,
  clearLabel,
  disabled,
  onClear,
}: {
  labelId: string;
  label: string;
  required?: boolean;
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
      {required ? (
        <Text style={[styles.required, { color: colors.destructiveForeground }]}>Required</Text>
      ) : null}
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

function FieldError({ message, onAccent }: { message: string; onAccent: boolean }) {
  const { colors } = useTheme();

  return (
    <Text
      role="alert"
      style={[
        { color: colors.destructiveForeground },
        onAccent && [styles.onAccent, { backgroundColor: colors.card }],
      ]}>
      {message}
    </Text>
  );
}

/**
 * A labelled menu of choices. Closing it without choosing an item leaves the
 * value as it was. When empty is allowed, the prompt is an item that clears it.
 */
function ChoiceMenu<T extends string>({
  labelId,
  label,
  placeholder,
  value,
  choices,
  disabled,
  invalid = false,
  scroll = false,
  allowEmpty = false,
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
  allowEmpty?: boolean;
  onChange: (value: T | null) => void;
}) {
  const { colors, scheme } = useTheme();
  const chosen = labelFor(choices, value);

  const items = (
    <>
      {allowEmpty ? (
        <DropdownMenuItem
          accessibilityLabel={placeholder}
          accessibilityState={{ selected: value === null }}
          onPress={() => onChange(null)}>
          <Text>{placeholder}</Text>
        </DropdownMenuItem>
      ) : null}
      {choices.map((choice) => (
        <DropdownMenuItem key={choice.value} onPress={() => onChange(choice.value)}>
          <Text>{choice.label}</Text>
        </DropdownMenuItem>
      ))}
    </>
  );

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
 * Profile fields. Saving and clearing go through the API. A first-run save
 * sends only the fields that have a value, and requires a state and a
 * postcode. Settings sends every field, so a blank one is cleared.
 */
export function ProfileForm({
  initialProfile,
  saveLabel,
  allowClear = false,
  requireLocation = false,
  pinSave = false,
  onAccent = false,
  onSaved,
}: {
  initialProfile: SubscriberProfile | null;
  saveLabel: string;
  allowClear?: boolean;
  requireLocation?: boolean;
  pinSave?: boolean;
  onAccent?: boolean;
  onSaved: (profile: SubscriberProfile) => void;
}) {
  const starting = initialProfile ?? EMPTY;
  const yearRange = birthYearBounds();
  const [postcode, setPostcode] = useState(starting.postcode ?? '');
  const [year, setYear] = useState(starting.birth_year === null ? '' : String(starting.birth_year));
  const [gender, setGender] = useState<SubscriberGender | null>(starting.gender);
  const [region, setRegion] = useState<SubscriberRegion | null>(starting.region_code);
  const [errors, setErrors] = useState<{ postcode?: string; year?: string; state?: string }>({});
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
    const nextErrors: { postcode?: string; year?: string; state?: string } = {};

    if (requireLocation && region === null) {
      nextErrors.state = 'Choose a state.';
    }

    if (requireLocation && postcode === '') {
      nextErrors.postcode = 'Enter a four-digit postcode.';
    } else if (postcode !== '' && !POSTCODE.test(postcode)) {
      nextErrors.postcode = 'Enter a four-digit postcode.';
    }

    if (year !== '' && !isBirthYear(Number(year))) {
      nextErrors.year = `Enter a year from ${yearRange.oldest} to ${yearRange.youngest}.`;
    }

    setErrors(nextErrors);

    if (
      nextErrors.postcode !== undefined ||
      nextErrors.year !== undefined ||
      nextErrors.state !== undefined
    ) {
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
    <View style={[styles.form, pinSave && styles.formFill]}>
      <View style={styles.form}>
        <View style={styles.field}>
          <FieldLabel
            labelId="state-label"
            label="State"
            required={requireLocation}
            clearLabel="Clear state"
            disabled={saving}
            onClear={
              allowClear && starting.region_code !== null
                ? () => void clear('region_code')
                : undefined
            }
          />
          <ChoiceMenu
            labelId="state-label"
            label={requireLocation ? 'State, Required' : 'State'}
            placeholder="Choose a state"
            value={region}
            choices={STATES}
            disabled={saving}
            invalid={errors.state !== undefined}
            onChange={(value) => {
              setRegion(value);
              setErrors((before) => ({ ...before, state: undefined }));
            }}
          />
          {errors.state === undefined ? null : (
            <FieldError message={errors.state} onAccent={onAccent} />
          )}
        </View>
        <View style={styles.field}>
          <FieldLabel
            labelId="postcode-label"
            label="Postcode"
            required={requireLocation}
            clearLabel="Clear postcode"
            disabled={saving}
            onClear={
              allowClear && starting.postcode !== null ? () => void clear('postcode') : undefined
            }
          />
          <Input
            aria-labelledby="postcode-label"
            aria-invalid={errors.postcode !== undefined}
            accessibilityLabel={requireLocation ? 'Postcode, Required' : 'Postcode'}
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
            <FieldError message={errors.postcode} onAccent={onAccent} />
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
          <Input
            aria-labelledby="year-label"
            aria-invalid={errors.year !== undefined}
            accessibilityLabel="Year of birth"
            autoComplete="birthdate-year"
            editable={!saving}
            inputMode="numeric"
            keyboardType="number-pad"
            maxLength={4}
            value={year}
            onChangeText={(value) => {
              setYear(value.replace(/[^0-9]/g, '').slice(0, 4));
              setErrors((before) => ({ ...before, year: undefined }));
            }}
          />
          {errors.year === undefined ? null : (
            <FieldError message={errors.year} onAccent={onAccent} />
          )}
        </View>
        <View style={styles.field}>
          <FieldLabel
            labelId="gender-label"
            label="Gender"
            clearLabel="Clear gender"
            disabled={saving}
            onClear={
              allowClear && starting.gender !== null ? () => void clear('gender') : undefined
            }
          />
          <ChoiceMenu
            labelId="gender-label"
            label="Gender"
            placeholder="Choose a gender"
            value={gender}
            choices={GENDERS}
            disabled={saving}
            allowEmpty
            onChange={setGender}
          />
        </View>
      </View>
      {failure === null ? null : <ErrorNotice error={failure} action="The profile was not saved" />}
      <View style={styles.actions}>
        <Button size="lg" disabled={saving} aria-busy={saving} onPress={submit}>
          <Text>{saving ? 'Saving…' : saveLabel}</Text>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  formFill: { flexGrow: 1, justifyContent: 'space-between' },
  actions: { gap: spacing.sm },
  field: { gap: spacing.sm },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: { flex: 1 },
  required: {
    ...typeScale.sm,
  },
  onAccent: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    paddingHorizontal: spacing.xs,
    borderRadius: radius.sm,
  },
  clear: {
    ...typeScale.xs,
    fontFamily: FONT_FAMILY.semibold,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  clearPressed: { opacity: 0.7 },
  menuTrigger: { justifyContent: 'space-between', alignSelf: 'stretch' },
  menuValue: { flex: 1, textAlign: 'left' },
  menu: { width: '100%', maxWidth: 360 },
  menuList: { maxHeight: 288 },
});
