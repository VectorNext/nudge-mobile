import { Link } from 'expo-router';
import { ChevronRight, CircleHelp } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState, LoadingRows } from '@/components/states';
import { CardRow } from '@/components/ui/card';
import { CountBadge } from '@/components/ui/count-badge';
import { Empty } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useResource } from '@/lib/api/hooks';
import type { SubscriberQuestion } from '@/lib/api/types';
import { iconFor } from '@/lib/icons';
import { categoryFor } from '@/lib/labels';
import { pageInset, spacing, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

type QuestionsTab = 'unanswered' | 'answered';

function answerLabel(question: SubscriberQuestion): string | null {
  if (question.answer.length === 0) {
    return null;
  }

  return question.options
    .filter((option) => question.answer.includes(option.id))
    .map((option) => option.label)
    .join(', ');
}

function QuestionRow({ question }: { question: SubscriberQuestion }) {
  const { colors } = useTheme();
  const answer = answerLabel(question);
  const category = categoryFor(question.organisation.category);
  const label = [question.text, question.organisation.name, answer ?? 'Unanswered'].join('. ');

  return (
    <Link href={`/settings/questions/${question.id}`} asChild>
      <CardRow accessibilityLabel={label} style={styles.row}>
        <View style={styles.copy}>
          <Text style={styles.question}>{question.text}</Text>
          <View style={styles.organisation}>
            <View aria-hidden>
              <Icon as={iconFor(category.icon)} size={14} color={colors.mutedForeground} />
            </View>
            <Text variant="muted" style={styles.organisationName}>
              {question.organisation.name}
            </Text>
          </View>
          {answer === null ? null : (
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.answer, { color: colors.primary }]}>
              {answer}
            </Text>
          )}
        </View>
        <View aria-hidden style={styles.arrow}>
          <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
        </View>
      </CardRow>
    </Link>
  );
}

/**
 * Questions this person is asked. Unanswered and answered each have a tab.
 */
export default function SettingsQuestionsScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const questions = useResource('questions', (api) => api.listQuestions());
  const [tab, setTab] = useState<QuestionsTab>('unanswered');

  if (questions.data === undefined) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        {questions.error === undefined ? (
          <LoadingRows rows={3} />
        ) : (
          <ErrorState error={questions.error} onRetry={questions.reload} />
        )}
      </View>
    );
  }

  const unanswered = questions.data.questions.filter((question) => question.answer.length === 0);
  const answered = questions.data.questions.filter((question) => question.answer.length > 0);
  const shown = tab === 'unanswered' ? unanswered : answered;
  const unansweredTabLabel =
    unanswered.length === 0
      ? 'Unanswered'
      : unanswered.length === 1
        ? 'Unanswered, 1 unanswered'
        : `Unanswered, ${unanswered.length} unanswered`;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      {questions.data.questions.length === 0 ? (
        <Empty
          icon={CircleHelp}
          title="No questions"
          description="Questions from channels you follow show here."
        />
      ) : (
        <>
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label="Questions"
            value={tab}
            onValueChange={(value) => {
              if (value === 'unanswered' || value === 'answered') {
                setTab(value);
              }
            }}>
            <ToggleGroupItem value="unanswered" isFirst accessibilityLabel={unansweredTabLabel}>
              <Text>Unanswered</Text>
              <CountBadge
                count={unanswered.length}
                style={
                  tab === 'unanswered'
                    ? { borderWidth: 2, borderColor: colors.card }
                    : undefined
                }
              />
            </ToggleGroupItem>
            <ToggleGroupItem value="answered" isLast>
              <Text>Answered</Text>
            </ToggleGroupItem>
          </ToggleGroup>
          {shown.length === 0 ? (
            tab === 'unanswered' ? (
              <Empty icon={CircleHelp} title="Nothing unanswered" />
            ) : (
              <Empty icon={CircleHelp} title="No answers yet" />
            )
          ) : (
            shown.map((question) => <QuestionRow key={question.id} question={question} />)
          )}
        </>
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
  row: { alignItems: 'center' },
  copy: { flex: 1, gap: spacing.xs },
  question: { fontFamily: FONT_FAMILY.semibold },
  organisation: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  organisationName: { flex: 1 },
  answer: { flexShrink: 1 },
  arrow: { alignSelf: 'center' },
});
