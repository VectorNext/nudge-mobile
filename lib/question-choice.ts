import type { Question, QuestionOption } from '@/lib/api/types';

const isDeclined = (option: QuestionOption): boolean => option.kind === 'prefer_not_to_say';

/**
 * The next selection after a person chooses or clears one option.
 *
 * Prefer not to say stands alone. Choosing it clears every other answer, and
 * choosing another answer clears it. The check uses `kind`, never the label.
 */
export function nextChosenOptions(
  question: Question,
  chosen: string[],
  optionId: string,
  selected: boolean
): string[] {
  if (!question.multiple) {
    return selected ? [optionId] : [];
  }

  if (!selected) {
    return chosen.filter((id) => id !== optionId);
  }

  const option = question.options.find((row) => row.id === optionId);

  if (option !== undefined && isDeclined(option)) {
    return [optionId];
  }

  const declinedIds = new Set(question.options.filter(isDeclined).map((row) => row.id));
  const withoutDeclined = chosen.filter((id) => !declinedIds.has(id));

  return withoutDeclined.includes(optionId) ? withoutDeclined : [...withoutDeclined, optionId];
}
