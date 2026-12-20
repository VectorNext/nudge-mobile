import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckboxOption, RadioOption, RadioOptions } from '@/components/ui/option';
import { Text } from '@/components/ui/text';
import type { Question } from '@/lib/api/types';
import { spacing, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  question: { gap: spacing.xs, paddingHorizontal: spacing.lg },
  label: { fontFamily: FONT_FAMILY.medium },
  options: { paddingTop: spacing.xs },
  clear: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm },
});

/**
 * One optional question asked when subscribing.
 *
 * A question that takes several answers is a set of checkboxes. Every other
 * type, a dropdown and a yes or no included, is a set of radio buttons, which
 * shows each choice without opening anything. Leaving it untouched skips it,
 * and an answer to a radio question can be cleared.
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
  const { colors } = useTheme();
  return (
    <Card style={styles.question}>
      <Text style={styles.label}>{question.text}</Text>
      <Text variant="muted">
        {question.multiple ? 'Optional. Choose any that apply.' : 'Optional. Choose one.'}
      </Text>
      {question.multiple ? (
        <View role="group" aria-label={question.text} style={styles.options}>
          {question.options.map((option) => (
            <CheckboxOption
              key={option.id}
              label={option.label}
              checked={chosen.includes(option.id)}
              onCheckedChange={(checked) =>
                onChange(checked ? [...chosen, option.id] : chosen.filter((id) => id !== option.id))
              }
            />
          ))}
        </View>
      ) : (
        <>
          <RadioOptions
            aria-label={question.text}
            value={chosen[0]}
            onValueChange={(value) => onChange([value])}
            style={styles.options}>
            {question.options.map((option) => (
              <RadioOption key={option.id} value={option.id} label={option.label} />
            ))}
          </RadioOptions>
          {chosen.length === 0 ? null : (
            <Button
              variant="ghost"
              style={styles.clear}
              aria-label={`Clear your answer to: ${question.text}`}
              onPress={() => onChange([])}>
              <Text style={{ color: colors.primary }}>Clear answer</Text>
            </Button>
          )}
        </>
      )}
    </Card>
  );
}
