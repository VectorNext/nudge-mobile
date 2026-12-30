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
 * The optional profile step after a new registration. Skip sends nothing.
 * A channel link waits until this step is saved or skipped, and still does
 * not subscribe.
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
      <ScreenHeader title="Your profile" onBack={leave} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxl },
        ]}>
        <Text variant="lead">You can add these details now, or skip and do it later.</Text>
        <ProfileForm
          initialProfile={null}
          saveLabel="Save and continue"
          skipLabel="Skip for now"
          onSaved={leave}
          onSkip={leave}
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
