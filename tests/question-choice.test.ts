import type { Question } from '@/lib/api/types';
import { nextChosenOptions } from '@/lib/question-choice';

const teams: Question = {
  id: 'teams',
  text: 'Which teams do you follow?',
  type: 'checkbox',
  multiple: true,
  options: [
    { id: 'seniors', label: 'Seniors', kind: 'choice' },
    { id: 'unders', label: 'Under 14s', kind: 'choice' },
    { id: 'declined', label: 'Prefer not to say', kind: 'prefer_not_to_say' },
  ],
};

const help: Question = {
  id: 'help',
  text: 'Do you help set up on match days?',
  type: 'true_false',
  multiple: false,
  options: [
    { id: 'yes', label: 'Yes', kind: 'choice' },
    { id: 'no', label: 'No', kind: 'choice' },
    { id: 'declined', label: 'Prefer not to say', kind: 'prefer_not_to_say' },
  ],
};

describe('choosing an answer', () => {
  it('lets Prefer not to say stand alone on a question with several answers', () => {
    expect(nextChosenOptions(teams, ['seniors', 'unders'], 'declined', true)).toEqual(['declined']);
  });

  it('clears Prefer not to say when another answer is chosen', () => {
    expect(nextChosenOptions(teams, ['declined'], 'seniors', true)).toEqual(['seniors']);
  });

  it('keeps one answer on a question that takes one', () => {
    expect(nextChosenOptions(help, ['yes'], 'declined', true)).toEqual(['declined']);
  });
});
