import { Redirect, router, useLocalSearchParams } from 'expo-router';
import {
  FlaskConical,
  Link2,
  ListChecks,
  type LucideIcon,
  Smartphone,
  UserX,
} from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NudgeMark } from '@/components/nudge-mark';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { SAMPLE_JOIN_LINK } from '@/lib/api/demo/fixtures';
import { joinRoute, joinTarget, parseJoinLink } from '@/lib/join-link';
import { start, useSession } from '@/lib/session';
import { radius, spacing, useTheme } from '@/lib/theme';

function Point({ icon, title, children }: { icon: LucideIcon; title: string; children: string }) {
  const { colors } = useTheme();

  return (
    <View style={styles.point}>
      <View aria-hidden style={[styles.pointIcon, { backgroundColor: colors.accent }]}>
        <Icon as={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.pointCopy}>
        <Text variant="h4" aria-level={2}>
          {title}
        </Text>
        <Text style={{ color: colors.mutedForeground }}>{children}</Text>
      </View>
    </View>
  );
}

/**
 * The first screen. It says what Nudge is and what it does not ask for, and
 * asks for nothing: no sign-up, no details, and no permission.
 *
 * It also says, before a person relies on the app, that their subscriptions
 * live on this phone and cannot be recovered.
 */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { started } = useSession();
  const params = useLocalSearchParams();
  const target = joinTarget(params.organisation, params.channel);

  if (started) {
    return <Redirect href="/" />;
  }

  const begin = () => {
    start();
    router.replace('/');

    if (target !== null) {
      router.push(joinRoute(target));
    }
  };

  const openSampleLink = () => {
    const sample = parseJoinLink(SAMPLE_JOIN_LINK);

    if (sample !== null) {
      // `sample` marks the notice as new, so a screen reader announces it.
      router.setParams({ ...sample, sample: '1' });
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.xxxl, paddingBottom: insets.bottom + spacing.xxl },
      ]}>
      <View style={styles.introduction}>
        <View style={styles.header}>
          <View aria-hidden style={[styles.mark, { backgroundColor: colors.primary }]}>
            <NudgeMark size={36} color={colors.primaryForeground} />
          </View>
          <View style={styles.heading}>
            <Text variant="h1">Welcome to Nudge</Text>
            <Text variant="lead">
              Updates from your club, council, school, or parish, in one inbox.
            </Text>
          </View>
        </View>

        <View style={styles.points}>
          <Point icon={UserX} title="No account">
            Nudge never asks for your name, email address, phone number, or a password.
          </Point>
          <Point icon={ListChecks} title="You choose each channel">
            Subscribe to one channel at a time, and leave whenever you like.
          </Point>
          <Point icon={Smartphone} title="Kept on this phone">
            Your subscriptions live on this phone. If you delete Nudge or lose the phone, they are
            lost and cannot be recovered yet.
          </Point>
        </View>

        <Alert icon={FlaskConical} role="none">
          <AlertTitle>This is a demo</AlertTitle>
          <AlertDescription>
            The organisations and nudges are samples. Nothing leaves this phone, and everything
            starts again when the app reloads.
          </AlertDescription>
        </Alert>

        {target !== null ? (
          <Alert icon={Link2} role={params.sample === undefined ? 'none' : 'alert'}>
            <AlertTitle>You opened a link to a channel</AlertTitle>
            <AlertDescription>
              You will see that channel next. Nothing is subscribed until you choose to.
            </AlertDescription>
          </Alert>
        ) : null}
      </View>

      <View style={styles.actions}>
        <Button size="lg" onPress={begin}>
          <Text>{target === null ? 'Get started' : 'Continue to the channel'}</Text>
        </Button>
        {target === null ? (
          <Button variant="ghost" onPress={openSampleLink}>
            <Text style={{ color: colors.primary }}>Arrive from a sample join link</Text>
          </Button>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 40,
    paddingHorizontal: spacing.xxl,
  },
  introduction: { gap: spacing.xxxl },
  header: { gap: spacing.xl },
  mark: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.xxl,
  },
  heading: { gap: spacing.sm },
  points: { gap: spacing.xl },
  point: { flexDirection: 'row', gap: spacing.lg },
  pointIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  pointCopy: { flex: 1, gap: spacing.xxs },
  actions: { gap: spacing.md },
});
