import type { SubscriberQuestion } from '@/lib/api/types';
import { leavingRemovesAnswers } from '@/lib/leaving-removes-answers';

const parish = {
  slug: 'st-patricks-cathedral',
  name: 'St Patricks Cathedral',
  logo: null,
  category: 'faith_and_community' as const,
};

const shire = {
  slug: 'sutherland-shire-council',
  name: 'Sutherland Shire Council',
  logo: null,
  category: 'local_council' as const,
};

function question(
  overrides: Partial<SubscriberQuestion> & Pick<SubscriberQuestion, 'channels' | 'answer'>
): SubscriberQuestion {
  return {
    id: 'parishioner',
    text: 'Are you a parishioner or a visitor?',
    type: 'radio',
    multiple: false,
    organisation: parish,
    options: [],
    ...overrides,
  };
}

describe('leaving a channel', () => {
  it('removes an answer when this is the only followed channel that asks', () => {
    expect(
      leavingRemovesAnswers(
        { name: 'Parish News', organisation: parish.slug },
        [question({ channels: ['Parish News'], answer: ['parishioner'] })]
      )
    ).toBe(true);
  });

  it('keeps an answer while another followed channel still asks', () => {
    expect(
      leavingRemovesAnswers(
        { name: 'Parish News', organisation: parish.slug },
        [question({ channels: ['Parish Events', 'Parish News'], answer: ['parishioner'] })]
      )
    ).toBe(false);
  });

  it('ignores a question that was never answered', () => {
    expect(
      leavingRemovesAnswers(
        { name: 'Parish News', organisation: parish.slug },
        [question({ channels: ['Parish News'], answer: [] })]
      )
    ).toBe(false);
  });

  it('ignores an answer asked only on another channel', () => {
    expect(
      leavingRemovesAnswers(
        { name: 'Parish News', organisation: parish.slug },
        [question({ channels: ['Parish Events'], answer: ['parishioner'] })]
      )
    ).toBe(false);
  });

  it('does not match the same channel name in another organisation', () => {
    expect(
      leavingRemovesAnswers(
        { name: 'Parish News', organisation: parish.slug },
        [
          question({
            organisation: shire,
            channels: ['Parish News'],
            answer: ['parishioner'],
          }),
        ]
      )
    ).toBe(false);
  });
});
