import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Link2, ListChecks, Lock, type LucideIcon, UserX } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NudgeMark } from '@/components/nudge-mark';
import { ErrorNotice } from '@/components/states';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ApiError } from '@/lib/api/types';
import { joinTarget, type JoinTarget } from '@/lib/join-link';
import { getSession, rememberJoin, start, useSession } from '@/lib/session';
import { pageInset, radius, spacing, useTheme } from '@/lib/theme';

function Point({
  icon,
  title,
  fill,
  children,
}: {
  icon: LucideIcon;
  title: string;
  fill: string;
  children: string;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.point}>
      <View aria-hidden style={[styles.pointIcon, { backgroundColor: fill }]}>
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
 */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors, canvas } = useTheme();
  const { started, needsProfile, pendingJoin } = useSession();
  const params = useLocalSearchParams();
  const target = joinTarget(params.organisation, params.channel);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const actionLabel =
    started && needsProfile
      ? 'Continue'
      : target === null
        ? 'Get started'
        : 'Continue to the channel';

  if (started && !needsProfile) {
    return <Redirect href="/" />;
  }

  const openProfile = (join: JoinTarget | null) => {
    router.replace({
      pathname: '/profile',
      params: join ?? {},
    });
  };

  const begin = () => {
    setFailure(null);

    if (started && needsProfile) {
      openProfile(pendingJoin ?? target);

      return;
    }

    rememberJoin(target);
    start()
      .then(() => {
        const next = getSession();

        if (next.needsProfile) {
          openProfile(next.pendingJoin ?? target);

          return;
        }

        router.replace('/');
      })
      .catch((error: unknown) => {
        setFailure(
          error instanceof ApiError
            ? error
            : new ApiError('unexpected', 'Nudge could not start. Try again.')
        );
      });
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: canvas }]}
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
              Stay connected. Stay in control.
            </Text>
          </View>
        </View>

        <View style={styles.points}>
          <Point icon={UserX} title="No account needed" fill={colors.accent}>
            Nudge never asks for your name, email address, phone number, or a password.
          </Point>
          <Point icon={ListChecks} title="Choose your channels" fill={colors.accent}>
            Only hear from the organisations you choose through the channels you subscribe to.
          </Point>
          <Point icon={Lock} title="Your data stays private" fill={colors.accent}>
            An organisation may ask a question to send a more relevant notice, but never know who
            you are.
          </Point>
        </View>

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
        {failure === null ? null : (
          <ErrorNotice error={failure} action="Nudge could not start" />
        )}
        <Button size="lg" onPress={begin}>
          <Text>{actionLabel}</Text>
        </Button>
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
    paddingHorizontal: pageInset,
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
