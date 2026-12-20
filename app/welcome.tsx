import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { FlaskConical, Link2, ListChecks, type LucideIcon, Smartphone, UserX } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NudgeMark } from '@/components/nudge-mark';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { SAMPLE_JOIN_LINK } from '@/lib/api/demo/fixtures';
import { joinRoute, joinTarget, parseJoinLink } from '@/lib/join-link';
import { start, useSession } from '@/lib/session';
import { useTheme } from '@/lib/theme';

function Point({ icon, title, children }: { icon: LucideIcon; title: string; children: string }) {
  return (
    <View className="flex-row gap-4">
      <View aria-hidden className="bg-accent size-11 items-center justify-center rounded-full">
        <Icon as={icon} size={20} className="text-primary" />
      </View>
      <View className="flex-1 gap-0.5">
        <Text variant="h4" aria-level="2">
          {title}
        </Text>
        <Text className="text-muted-foreground">{children}</Text>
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
      className="bg-background flex-1"
      contentContainerClassName="grow justify-between gap-10 px-6"
      contentContainerStyle={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }}>
      <View className="gap-8">
        <View className="gap-5">
          <View
            aria-hidden
            className="bg-primary size-16 items-center justify-center rounded-2xl">
            <NudgeMark size={36} color={colors.primaryForeground} />
          </View>
          <View className="gap-2">
            <Text variant="h1">Welcome to Nudge</Text>
            <Text variant="lead">
              Updates from your club, council, school, or parish, in one inbox.
            </Text>
          </View>
        </View>

        <View className="gap-5">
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

      <View className="gap-3">
        <Button size="lg" onPress={begin}>
          <Text>{target === null ? 'Get started' : 'Continue to the channel'}</Text>
        </Button>
        {target === null ? (
          <Button variant="ghost" onPress={openSampleLink}>
            <Text className="text-primary">Arrive from a sample join link</Text>
          </Button>
        ) : null}
      </View>
    </ScrollView>
  );
}
