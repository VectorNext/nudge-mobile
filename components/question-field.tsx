import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { CheckboxOption, RadioOption, RadioOptions } from '@/components/ui/option';
import { Text } from '@/components/ui/text';
import type { Question } from '@/lib/api/types';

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
  return (
    <View className="bg-card border-border gap-1 rounded-xl border p-4">
      <Text className="font-medium">{question.text}</Text>
      <Text className="text-muted-foreground text-sm">
        {question.multiple ? 'Optional. Choose any that apply.' : 'Optional. Choose one.'}
      </Text>
      {question.multiple ? (
        <View role="group" aria-label={question.text} className="pt-1">
          {question.options.map((option) => (
            <CheckboxOption
              key={option.id}
              label={option.label}
              checked={chosen.includes(option.id)}
              onCheckedChange={(checked) =>
                onChange(
                  checked ? [...chosen, option.id] : chosen.filter((id) => id !== option.id)
                )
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
            className="pt-1">
            {question.options.map((option) => (
              <RadioOption key={option.id} value={option.id} label={option.label} />
            ))}
          </RadioOptions>
          {chosen.length === 0 ? null : (
            <Button
              variant="ghost"
              className="self-start px-2"
              aria-label={`Clear your answer to: ${question.text}`}
              onPress={() => onChange([])}>
              <Text className="text-primary">Clear answer</Text>
            </Button>
          )}
        </>
      )}
    </View>
  );
}
