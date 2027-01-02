import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileForm } from '@/components/profile-form';
import { ScreenHeader } from '@/components/screen-header';
import { Text } from '@/components/ui/text';
import { joinRoute, joinTarget } from '@/lib/join-link';
import { finishProfile, useSession } from '@/lib/session';
import { pageInset, spacing, useTheme } from '@/lib/theme';

/**
 * The profile step after a new registration. State and postcode are required.
 * A channel link waits until this step is saved, and still does not subscribe.
 */
export default function ProfileOnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { started, needsProfile, pendingJoin } = useSession();
  const params = useLocalSearchParams();
  const target =
    pendingJoin ?? joinTarget(params.organisation, params.channel) ?? joinTarget(params.slug, params.channel);

  if (!started) {
    return <Redirect href="/welcome" />;
  }

  if (!needsProfile) {
    return <Redirect href="/" />;
  }

  const leave = () => {
    const next = finishProfile() ?? target;

    router.replace('/');

    if (next !== null) {
      router.push(joinRoute(next));
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Your profile" back={false} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}>
        <Text>
          The details below are used to help organisations send you more relevant nudges.
          Organisations never know who you are. If you do not want to provide specific details,
          select &apos;Prefer not to say&apos;. State and Postcode are currently required.
        </Text>
        <ProfileForm
          initialProfile={null}
          saveLabel="Save and continue"
          requireLocation
          onSaved={leave}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    gap: spacing.xxl,
    paddingHorizontal: pageInset,
    paddingTop: spacing.md,
  },
});
