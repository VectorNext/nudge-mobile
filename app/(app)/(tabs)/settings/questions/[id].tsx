import { router, useLocalSearchParams } from 'expo-router';
import { Info } from 'lucide-react-native';
import { useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { QuestionField } from '@/components/question-field';
import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useResource } from '@/lib/api/hooks';
import { ApiError } from '@/lib/api/types';
import { iconFor } from '@/lib/icons';
import { categoryFor } from '@/lib/labels';
import { pageInset, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

/**
 * One question from Settings. Save stores the current choice. Clear answer
 * removes it, because a radio cannot be unselected.
 */
export default function SettingsQuestionScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const questions = useResource('questions', (api) => api.listQuestions());
  const question = questions.data?.questions.find((row) => row.id === id);
  const [chosen, setChosen] = useState<string[] | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);

  if (questions.data === undefined) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        {questions.error === undefined ? (
          <LoadingRows rows={2} />
        ) : (
          <ErrorState error={questions.error} onRetry={questions.reload} />
        )}
      </View>
    );
  }

  if (question === undefined) {
    return (
      <View style={[styles.screen, { backgroundColor: colors.background }]}>
        <ErrorState
          error={new ApiError('not_found', 'This question is not one you are asked.')}
          onRetry={questions.reload}
        />
      </View>
    );
  }

  const selection = chosen ?? question.answer;
  const stored = question.answer.length > 0;
  const category = categoryFor(question.organisation.category);

  const save = async (optionIds: string[], announcement: string) => {
    setSaving(true);
    setFailure(null);

    try {
      await api.saveAnswers({ [question.id]: optionIds });
      AccessibilityInfo.announceForAccessibility(announcement);
      router.back();
    } catch (error) {
      setFailure(
        error instanceof ApiError
          ? error
          : new ApiError('unexpected', 'The answer was not saved.')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <View style={styles.organisation}>
        <OrganisationAvatar organisation={question.organisation} size={44} />
        <View style={styles.copy}>
          <Text role="heading" aria-level={1} style={styles.name}>
            {question.organisation.name}
          </Text>
          <View style={styles.category}>
            <Icon as={iconFor(category.icon)} size={14} color={colors.mutedForeground} />
            <Text variant="muted" style={styles.categoryLabel}>
              {category.label}
            </Text>
          </View>
        </View>
      </View>
      <QuestionField question={question} chosen={selection} onChange={setChosen} />
      {failure === null ? null : (
        <ErrorNotice error={failure} action="The answer was not saved" />
      )}
      <Button
        size="lg"
        disabled={saving || selection.length === 0}
        aria-busy={saving}
        onPress={() => save(selection, 'Answer saved')}>
        <Text>{saving ? 'Saving…' : 'Save'}</Text>
      </Button>
      {stored ? (
        <Button
          size="lg"
          variant="outline"
          disabled={saving}
          onPress={() => save([], 'Answer cleared')}>
          <Text>Clear answer</Text>
        </Button>
      ) : null}
      <Alert icon={Info} variant="info" role="none">
        <AlertDescription>
          Answering questions helps organisations send you relevant nudges. They are optional, and
          organisations can only see totals, not who answered.
        </AlertDescription>
      </Alert>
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
  organisation: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  copy: { flex: 1, gap: spacing.xs },
  name: { fontFamily: FONT_FAMILY.semibold, lineHeight: typeScale.sm.lineHeight },
  category: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  categoryLabel: { flex: 1 },
});
