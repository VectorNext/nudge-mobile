import { Link, router, useLocalSearchParams } from 'expo-router';
import { CircleCheck, CircleSlash, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { AccessibilityInfo, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { QuestionField } from '@/components/question-field';
import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import { UnsubscribeDialog } from '@/components/unsubscribe-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useResource } from '@/lib/api/hooks';
import { type Answers, ApiError, type JoinChannel } from '@/lib/api/types';
import { formatRelayDisclosure } from '@/lib/format';
import { iconFor } from '@/lib/icons';

/**
 * What a join link, a QR code, or a channel on an organisation's page leads
 * to. It shows the channel and what comes with it, and waits. A person is
 * subscribed only when they press Subscribe, and only to this channel.
 */
export default function JoinChannelScreen() {
  const insets = useSafeAreaInsets();
  const { slug, channel: channelId } = useLocalSearchParams<{ slug: string; channel: string }>();
  const join = useResource(`join:${slug}:${channelId}`, (api) => api.getJoinChannel(slug, channelId));

  const { data, error } = join;

  if (data === undefined) {
    if (error?.kind === 'channel_unavailable') {
      return <Unavailable slug={slug} />;
    }

    return (
      <View className="bg-background flex-1 pt-4">
        {error === undefined ? <LoadingRows rows={2} /> : <ErrorState error={error} onRetry={join.reload} />}
      </View>
    );
  }

  return (
    <ScrollView
      className="bg-background flex-1"
      contentContainerClassName="gap-5 px-4 pt-4"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <View className="gap-4">
        <View className="flex-row items-center gap-3">
          <OrganisationAvatar organisation={data.organisation} size={52} />
          <View aria-hidden className="bg-accent size-11 items-center justify-center rounded-full">
            <Icon as={iconFor(data.channel.icon)} size={20} className="text-primary" />
          </View>
        </View>
        <View className="gap-2">
          <Text variant="h2" aria-level="1">
            {data.channel.subscribed
              ? `You are subscribed to ${data.channel.name} from ${data.organisation.name}`
              : `Subscribe to ${data.channel.name} from ${data.organisation.name}`}
          </Text>
          {data.channel.description === null ? null : (
            <Text className="text-muted-foreground">{data.channel.description}</Text>
          )}
        </View>
      </View>

      {data.channel.relaySources.length === 0 ? null : (
        <Alert icon={Share2} role="none">
          <AlertTitle>{formatRelayDisclosure(data.channel.relaySources)}</AlertTitle>
          <AlertDescription>
            {data.organisation.name} passes these on. They arrive in your inbox marked with where
            they came from.
          </AlertDescription>
        </Alert>
      )}

      {data.channel.subscribed ? <Subscribed join={data} /> : <Subscribe join={data} />}
    </ScrollView>
  );
}

function Subscribe({ join }: { join: JoinChannel }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);

  const subscribe = async () => {
    setSubmitting(true);
    setFailure(null);

    try {
      await api.subscribe(join.channel.id, answers);
    } catch (error) {
      setFailure(
        error instanceof ApiError ? error : new ApiError('unexpected', 'Nothing was changed. Try again.')
      );
      setSubmitting(false);

      return;
    }

    AccessibilityInfo.announceForAccessibility(`Subscribed to ${join.channel.name}`);
    router.dismissTo('/');
  };

  return (
    <>
      {join.questions.length === 0 ? null : (
        <View className="gap-3">
          <View className="gap-1">
            <Text variant="h3" aria-level="2">
              {join.questions.length === 1 ? 'One optional question' : 'Optional questions'}
            </Text>
            <Text className="text-muted-foreground">
              {join.organisation.name} uses answers to send people what suits them. It sees how many
              people gave each answer, not who. Skip anything you like.
            </Text>
          </View>
          {join.questions.map((question) => (
            <QuestionField
              key={question.id}
              question={question}
              chosen={answers[question.id] ?? []}
              onChange={(chosen) => setAnswers((current) => ({ ...current, [question.id]: chosen }))}
            />
          ))}
        </View>
      )}

      {failure === null || failure.kind === 'channel_unavailable' ? null : (
        <ErrorNotice error={failure} action="You were not subscribed" />
      )}
      {failure?.kind === 'channel_unavailable' ? (
        <Alert icon={CircleSlash} variant="destructive">
          <AlertTitle>This channel has just stopped taking subscribers</AlertTitle>
          <AlertDescription>You were not subscribed.</AlertDescription>
        </Alert>
      ) : null}

      <View className="gap-3">
        <Button size="lg" disabled={submitting} aria-busy={submitting} onPress={subscribe}>
          <Text>{submitting ? 'Subscribing…' : `Subscribe to ${join.channel.name}`}</Text>
        </Button>
        <Text className="text-muted-foreground text-center text-sm">
          You subscribe to this channel only, and can leave at any time. Notifications stay off
          until you turn them on in Subscriptions.
        </Text>
      </View>
    </>
  );
}

function Subscribed({ join }: { join: JoinChannel }) {
  return (
    <View className="gap-3">
      <Alert icon={CircleCheck} role="none" iconClassName="text-primary">
        <AlertTitle>Its nudges arrive in your inbox</AlertTitle>
        <AlertDescription>
          Notifications for this channel are chosen in Subscriptions.
        </AlertDescription>
      </Alert>
      <Button variant="outline" onPress={() => router.dismissTo('/subscriptions')}>
        <Text>Manage in Subscriptions</Text>
      </Button>
      <UnsubscribeDialog channel={join.channel} organisation={join.organisation.name} />
    </View>
  );
}

/** A paused channel, a channel that was deleted, or a link that was never right. */
function Unavailable({ slug }: { slug: string }) {
  return (
    <View className="bg-background flex-1 justify-center">
      <Empty
        icon={CircleSlash}
        title="This channel is not available"
        description="It may be paused, or the link may be out of date. You have not been subscribed to anything.">
        <View className="gap-2 self-stretch">
          <Link href={{ pathname: '/organisations/[slug]', params: { slug } }} replace asChild>
            <Button>
              <Text>See the organisation’s channels</Text>
            </Button>
          </Link>
          <Button variant="outline" onPress={() => router.dismissTo('/discover')}>
            <Text>Find another organisation</Text>
          </Button>
        </View>
      </Empty>
    </View>
  );
}
