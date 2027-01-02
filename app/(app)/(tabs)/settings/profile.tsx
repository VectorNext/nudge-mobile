import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileForm } from '@/components/profile-form';
import { ErrorState, LoadingRows } from '@/components/states';
import { Text } from '@/components/ui/text';
import { useResource } from '@/lib/api/hooks';
import { pageInset, spacing, useTheme } from '@/lib/theme';

/**
 * The optional profile from Settings. Each field can be saved or cleared.
 */
export default function SettingsProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const profile = useResource('profile', (api) => api.getProfile());
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      {profile.data === undefined ? (
        profile.error === undefined ? (
          <LoadingRows rows={1} />
        ) : (
          <ErrorState error={profile.error} onRetry={profile.reload} />
        )
      ) : (
        <View style={styles.form}>
          <Text variant="muted">
            These details are optional. They can be used to send more relevant nudges. Organisations
            never know who you are.
          </Text>
          <ProfileForm
            key={JSON.stringify(profile.data)}
            initialProfile={profile.data}
            saveLabel="Save profile"
            allowClear
            onSaved={(saved) => {
              const empty =
                saved.postcode === null &&
                saved.birth_year === null &&
                saved.gender === null &&
                saved.region_code === null;
              setSavedNotice(empty ? 'Profile cleared' : 'Profile saved');
              profile.reload();
            }}
          />
          {savedNotice === null ? null : (
            <Text role="status" variant="muted">
              {savedNotice}
            </Text>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    gap: spacing.md,
    paddingHorizontal: pageInset,
    paddingTop: spacing.md,
  },
  form: { gap: spacing.md },
});
