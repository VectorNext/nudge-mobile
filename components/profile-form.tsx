import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ErrorNotice } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RadioOption, RadioOptions } from '@/components/ui/option';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import {
  ApiError,
  type SubscriberGender,
  type SubscriberProfile,
  type SubscriberProfileUpdate,
  type SubscriberRegion,
} from '@/lib/api/types';
import { spacing, useTheme } from '@/lib/theme';

const POSTCODE = /^[0-9]{4}$/;
const YEAR = /^[0-9]{4}$/;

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

    if (year !== '' && (!YEAR.test(year) || Number(year) < 1900 || Number(year) > new Date().getFullYear())) {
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
        These details are optional. Organisations can use them to send local or age-based notices.
        They are not shown to them. You can clear them whenever you like. If you leave the state
        blank, it is taken from the postcode.
      </Text>
      <View style={styles.field}>
        <Text nativeID="postcode-label" variant="h4" aria-level={2}>
          Postcode
        </Text>
        <Input
          aria-labelledby="postcode-label"
          aria-invalid={errors.postcode !== undefined}
          accessibilityLabel="Postcode"
          autoComplete="postal-code"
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
        {allowClear && starting.postcode !== null ? (
          <Button variant="ghost" disabled={saving} onPress={() => void clear('postcode')}>
            <Text>Clear postcode</Text>
          </Button>
        ) : null}
      </View>
      <View style={styles.field}>
        <Text nativeID="year-label" variant="h4" aria-level={2}>
          Year of birth
        </Text>
        <Input
          aria-labelledby="year-label"
          aria-invalid={errors.year !== undefined}
          accessibilityLabel="Year of birth"
          autoComplete="birthdate-year"
          keyboardType="number-pad"
          maxLength={4}
          value={year}
          onChangeText={(value) => {
            setYear(value.replace(/[^0-9]/g, ''));
            setErrors((before) => ({ ...before, year: undefined }));
          }}
        />
        {errors.year === undefined ? null : (
          <Text role="alert" style={{ color: colors.destructiveForeground }}>
            {errors.year}
          </Text>
        )}
        {allowClear && starting.birth_year !== null ? (
          <Button variant="ghost" disabled={saving} onPress={() => void clear('birth_year')}>
            <Text>Clear year of birth</Text>
          </Button>
        ) : null}
      </View>
      <View style={styles.field}>
        <Text variant="h4" aria-level={2}>
          Gender
        </Text>
        <RadioOptions
          aria-label="Gender"
          value={gender ?? undefined}
          onValueChange={(value) => setGender(value as SubscriberGender)}>
          {GENDERS.map((choice) => (
            <RadioOption key={choice.value} value={choice.value} label={choice.label} />
          ))}
        </RadioOptions>
        <Text variant="muted">Prefer not to say is stored, and organisations cannot target it.</Text>
        {gender === null ? null : (
          <Button
            variant="ghost"
            disabled={saving}
            onPress={() => {
              if (allowClear && starting.gender !== null) {
                void clear('gender');

                return;
              }

              setGender(null);
            }}>
            <Text>Clear gender</Text>
          </Button>
        )}
      </View>
      <View style={styles.field}>
        <Text variant="h4" aria-level={2}>
          State
        </Text>
        <RadioOptions
          aria-label="State"
          value={region ?? undefined}
          onValueChange={(value) => setRegion(value as SubscriberRegion)}>
          {STATES.map((choice) => (
            <RadioOption key={choice.value} value={choice.value} label={choice.label} />
          ))}
        </RadioOptions>
        {region === null ? null : (
          <Button
            variant="ghost"
            disabled={saving}
            onPress={() => {
              if (allowClear && starting.region_code !== null) {
                void clear('region_code');

                return;
              }

              setRegion(null);
            }}>
            <Text>Clear state</Text>
          </Button>
        )}
      </View>
      {failure === null ? null : <ErrorNotice error={failure} action="The profile was not saved" />}
      <Button size="lg" disabled={saving} aria-busy={saving} onPress={submit}>
        <Text>{saving ? 'Saving…' : saveLabel}</Text>
      </Button>
      {skipLabel === undefined || onSkip === undefined ? null : (
        <Button variant="ghost" disabled={saving} onPress={onSkip}>
          <Text>{skipLabel}</Text>
        </Button>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  field: { gap: spacing.sm },
});
