import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { QuestionField } from '@/components/question-field';
import { RelaySourceRow } from '@/components/relay-source-row';
import { goBack } from '@/components/screen-header';
import { SheetScreen } from '@/components/sheet-screen';
import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useResource } from '@/lib/api/hooks';
import {
  ApiError,
  type Answers,
  type JoinChannel,
  type RelaySource,
  type SubscriptionGroup,
} from '@/lib/api/types';
import { joinRoute, joinTarget } from '@/lib/join-link';
import { spacing } from '@/lib/theme';

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  questions: { gap: spacing.md },
  relays: { gap: spacing.sm },
});

/**
 * The sheet that opens after a person subscribes. Thanks, optional questions,
 * and relay switches sit in one scroll. Nothing on it is required, and closing
 * it never affects the subscription.
 *
 * The address can be opened on its own. If this person is not subscribed to
 * the channel, they are sent to the channel, so the sheet never says they
 * subscribed when they did not. Opening it is not recorded.
 */
export default function SubscribedSheet() {
  const { slug, channel: channelId } = useLocalSearchParams<{ slug: string; channel: string }>();
  const join = useResource(`join:${slug}:${channelId}`, (api) =>
    api.getJoinChannel(slug, channelId)
  );
  const subscriptions = useResource('subscriptions', (api) => api.listSubscriptions());
  const [heldJoin, setHeldJoin] = useState<JoinChannel>();
  const [heldSubscriptions, setHeldSubscriptions] = useState<SubscriptionGroup[]>();
  const [answers, setAnswers] = useState<Answers>({});
  const [accepted, setAccepted] = useState<Record<string, boolean>>();
  const [savingRelay, setSavingRelay] = useState(false);
  const [savingAnswers, setSavingAnswers] = useState(false);
  const [relayFailure, setRelayFailure] = useState<ApiError | null>(null);
  const [answerFailure, setAnswerFailure] = useState<ApiError | null>(null);

  if (join.data !== undefined && heldJoin === undefined) {
    setHeldJoin(join.data);
  }

  if (subscriptions.data !== undefined && heldSubscriptions === undefined) {
    setHeldSubscriptions(subscriptions.data);
  }

  const data = heldJoin ?? join.data;
  const groups = heldSubscriptions ?? subscriptions.data;

  if (accepted === undefined && data !== undefined && groups !== undefined) {
    const sources = relaySourcesFor(groups, channelId, data.channel.relaySources);
    setAccepted(
      Object.fromEntries(
        sources.flatMap((source) =>
          source.id === undefined ? [] : [[source.id, source.accepted === true]]
        )
      )
    );
  }

  if (data !== undefined && !data.channel.subscribed) {
    const target = joinTarget(slug, channelId);

    return <Redirect href={target === null ? '/discover' : joinRoute(target)} />;
  }

  if (data === undefined || groups === undefined || accepted === undefined) {
    const error = join.error ?? subscriptions.error;

    return (
      <SheetScreen title="Subscribed">
        {error === undefined ? (
          <LoadingRows rows={2} />
        ) : (
          <ErrorState
            error={error}
            onRetry={() => {
              join.reload();
              subscriptions.reload();
            }}
          />
        )}
      </SheetScreen>
    );
  }

  const sources = relaySourcesFor(groups, channelId, data.channel.relaySources);
  const asks = data.questions.length > 0;
  const relays = sources.length > 0;

  const setRelay = async (relayId: string, nextChecked: boolean) => {
    if (api.updateRelays === undefined || accepted === undefined || savingRelay) {
      return;
    }

    const previous = accepted;
    const next = { ...accepted, [relayId]: nextChecked };
    const chosen = sources.flatMap((source) =>
      source.id !== undefined && next[source.id] === true ? [source.id] : []
    );

    setAccepted(next);
    setSavingRelay(true);
    setRelayFailure(null);

    try {
      await api.updateRelays(channelId, chosen);
    } catch (error) {
      setAccepted(previous);
      setRelayFailure(
        error instanceof ApiError
          ? error
          : new ApiError('unexpected', 'Nothing was changed. Try again.')
      );
    } finally {
      setSavingRelay(false);
    }
  };

  const finish = async () => {
    const chosen = Object.fromEntries(
      Object.entries(answers).filter(([, optionIds]) => optionIds.length > 0)
    );

    if (Object.keys(chosen).length === 0) {
      goBack();

      return;
    }

    setSavingAnswers(true);
    setAnswerFailure(null);

    try {
      await api.saveAnswers(channelId, chosen);
      goBack();
    } catch (error) {
      const failure =
        error instanceof ApiError
          ? error
          : new ApiError('unexpected', 'The answers were not saved. You are still subscribed.');

      setAnswerFailure(
        failure.kind === 'offline'
          ? failure
          : new ApiError(failure.kind, 'You are still subscribed.')
      );
    } finally {
      setSavingAnswers(false);
    }
  };

  return (
    <SheetScreen title={`Thanks for subscribing to ${data.channel.name}`}>
      {asks ? (
        <View style={styles.section}>
          <Text variant="muted">
            To help {data.organisation.name} send you relevant nudges, answer the questions below.
            They are optional, and {data.organisation.name} only sees totals, not who answered.
          </Text>
          <View style={styles.questions}>
            {data.questions.map((question) => (
              <QuestionField
                key={question.id}
                question={question}
                chosen={answers[question.id] ?? []}
                onChange={(chosen) =>
                  setAnswers((before) => ({ ...before, [question.id]: chosen }))
                }
              />
            ))}
          </View>
        </View>
      ) : null}
      {relays ? (
        <View style={styles.section}>
          <Text variant="h4" aria-level={2}>
            Also includes nudges from
          </Text>
          {relayFailure === null ? null : (
            <ErrorNotice error={relayFailure} action="The relay choice was not saved" />
          )}
          <View style={styles.relays}>
            {sources.map((source) => (
              <RelaySourceRow
                key={source.id ?? `${source.channel}:${source.organisation}`}
                source={source}
                checked={source.id === undefined ? false : accepted?.[source.id] === true}
                disabled={savingRelay || source.id === undefined}
                onCheckedChange={
                  source.id === undefined
                    ? undefined
                    : (checked) => {
                        void setRelay(source.id as string, checked);
                      }
                }
              />
            ))}
          </View>
        </View>
      ) : null}
      {asks || relays ? null : (
        <Text variant="muted">New nudges from this channel will arrive in your inbox.</Text>
      )}
      {answerFailure === null ? null : (
        <ErrorNotice error={answerFailure} action="The answers were not saved" />
      )}
      <Button size="lg" disabled={savingAnswers} aria-busy={savingAnswers} onPress={finish}>
        <Text>{savingAnswers ? 'Saving…' : 'Done'}</Text>
      </Button>
    </SheetScreen>
  );
}

function relaySourcesFor(
  groups: SubscriptionGroup[],
  channelId: string,
  disclosed: RelaySource[]
): RelaySource[] {
  const subscribed = groups
    .flatMap((group) => group.channels)
    .find((channel) => channel.id === channelId);
  const acceptedById = new Map(
    (subscribed?.relaySources ?? []).flatMap((source) =>
      source.id === undefined ? [] : [[source.id, source.accepted === true]]
    )
  );

  return disclosed.map((source) => ({
    ...source,
    accepted: source.id === undefined ? undefined : (acceptedById.get(source.id) ?? false),
  }));
}
