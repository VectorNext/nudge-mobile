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
 * Back returns to welcome. A channel link waits until this step is saved, and
 * still does not subscribe.
 */
export default function ProfileOnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { canvas } = useTheme();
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

  const backToWelcome = () => {
    router.replace({
      pathname: '/welcome',
      params: target ?? {},
    });
  };

  return (
    <View style={[styles.screen, { backgroundColor: canvas }]}>
      <ScreenHeader title="Profile" onBack={backToWelcome} backgroundColor={canvas} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}>
        <Text variant="muted">
          The details below are used to help organisations send you more relevant nudges.
          Organisations never know who you are.
        </Text>
        <ProfileForm
          initialProfile={null}
          saveLabel="Save and continue"
          requireLocation
          pinSave
          onAccent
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
