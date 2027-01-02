import type { SubscriberQuestion } from '@/lib/api/types';

/**
 * Whether leaving this channel would delete a stored answer.
 *
 * An answer stays while another followed channel still asks the question.
 * Channel names are unique within an organisation, which is how the questions
 * list names the followed channels that ask each one.
 */
export function leavingRemovesAnswers(
  channel: { name: string; organisation: string },
  questions: SubscriberQuestion[]
): boolean {
  return questions.some(
    (question) =>
      question.organisation.slug === channel.organisation &&
      question.answer.length > 0 &&
      question.channels.length === 1 &&
      question.channels[0] === channel.name
  );
}
