import { Redirect, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { QuestionField } from '@/components/question-field';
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
  type SubscriberQuestions,
} from '@/lib/api/types';
import { joinRoute, joinTarget } from '@/lib/join-link';
import { spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  section: { gap: spacing.xxl },
  questions: { gap: spacing.md },
  paragraph: { textAlign: 'center', paddingHorizontal: spacing.lg },
  channelName: {
    fontFamily: FONT_FAMILY.semibold,
    fontSize: typeScale.xxl.fontSize,
    lineHeight: typeScale.xxl.lineHeight,
  },
});

/**
 * The sheet that opens after a person subscribes. Thanks and optional questions
 * sit in one scroll. Nothing on it is required, and closing it never affects
 * the subscription.
 *
 * The address can be opened on its own. If this person is not subscribed to
 * the channel, they are sent to the channel, so the sheet never says they
 * subscribed when they did not. Opening it is not recorded.
 */
export default function SubscribedSheet() {
  const { colors } = useTheme();
  const { slug, channel: channelId } = useLocalSearchParams<{ slug: string; channel: string }>();
  const join = useResource(`join:${slug}:${channelId}`, (api) =>
    api.getJoinChannel(slug, channelId)
  );
  const asked = useResource('questions', (api) => api.listQuestions());
  const [heldJoin, setHeldJoin] = useState<JoinChannel>();
  const [heldAsked, setHeldAsked] = useState<SubscriberQuestions>();
  const [answers, setAnswers] = useState<Answers>({});
  const [savingAnswers, setSavingAnswers] = useState(false);
  const [answerFailure, setAnswerFailure] = useState<ApiError | null>(null);

  if (join.data !== undefined && heldJoin === undefined) {
    setHeldJoin(join.data);
  }

  if (asked.data !== undefined && heldAsked === undefined) {
    setHeldAsked(asked.data);
  }

  const data = heldJoin ?? join.data;
  const askedQuestions = heldAsked ?? asked.data;

  if (data !== undefined && !data.channel.subscribed) {
    const target = joinTarget(slug, channelId);

    return <Redirect href={target === null ? '/discover' : joinRoute(target)} />;
  }

  if (data === undefined) {
    return (
      <SheetScreen title="Subscribed">
        {join.error === undefined ? (
          <LoadingRows rows={2} />
        ) : (
          <ErrorState error={join.error} onRetry={join.reload} />
        )}
      </SheetScreen>
    );
  }

  if (asked.data === undefined && asked.error === undefined && heldAsked === undefined) {
    return (
      <SheetScreen title="Subscribed">
        <LoadingRows rows={2} />
      </SheetScreen>
    );
  }

  const unansweredIds =
    askedQuestions === undefined
      ? null
      : new Set(
          askedQuestions.questions
            .filter((question) => question.answer.length === 0)
            .map((question) => question.id)
        );
  const questions =
    unansweredIds === null
      ? data.questions
      : data.questions.filter((question) => unansweredIds.has(question.id));
  const asks = questions.length > 0;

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
      await api.saveAnswers(chosen);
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
    <SheetScreen
      title={
        <>
          Thanks for subscribing to{' '}
          <Text style={[styles.channelName, { color: colors.primary }]}>{data.channel.name}</Text>
        </>
      }
      icon={Check}>
      {asks ? (
        <View style={styles.section}>
          <Text variant="muted" style={styles.paragraph}>
            To help {data.organisation.name} send you relevant nudges, please answer the questions
            below. They are optional, and organisations can only see totals, not who answered.
          </Text>
          <View style={styles.questions}>
            {questions.map((question) => (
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
      ) : (
        <Text variant="muted" style={styles.paragraph}>
          New nudges from this channel will arrive in your inbox.
        </Text>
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
