import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { CheckboxOption, RadioOption, RadioOptions } from '@/components/ui/option';
import { Text } from '@/components/ui/text';
import type { Question } from '@/lib/api/types';
import { nextChosenOptions } from '@/lib/question-choice';
import { spacing } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  question: { gap: spacing.xs, paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  label: { fontFamily: FONT_FAMILY.medium },
  options: { paddingTop: spacing.xs },
});

/**
 * One optional question asked when subscribing, or later from Settings.
 *
 * A question that takes several answers is a set of checkboxes. Every other
 * type, a dropdown and a yes or no included, is a set of radio buttons, which
 * shows each choice without opening anything. Leaving it untouched skips it.
 */
export function QuestionField({
  question,
  chosen,
  onChange,
}: {
  question: Question;
  chosen: string[];
  onChange: (chosen: string[]) => void;
}) {
  return (
    <Card style={styles.question}>
      <Text style={styles.label}>{question.text}</Text>
      <Text variant="muted">
        {question.multiple ? 'Choose any that apply.' : 'Choose one.'}
      </Text>
      {question.multiple ? (
        <View role="group" aria-label={question.text} style={styles.options}>
          {question.options.map((option) => (
            <CheckboxOption
              compact
              key={option.id}
              label={option.label}
              checked={chosen.includes(option.id)}
              onCheckedChange={(checked) =>
                onChange(nextChosenOptions(question, chosen, option.id, checked))
              }
            />
          ))}
        </View>
      ) : (
        <RadioOptions
          aria-label={question.text}
          value={chosen[0]}
          onValueChange={(value) => onChange(nextChosenOptions(question, chosen, value, true))}
          style={styles.options}>
          {question.options.map((option) => (
            <RadioOption compact key={option.id} value={option.id} label={option.label} />
          ))}
        </RadioOptions>
      )}
    </Card>
  );
}
