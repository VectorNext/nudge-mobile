import { CHANNELS, NUDGES, QUESTIONS, ROVERS_SLUG } from '@/lib/api/demo/fixtures';
import {
  clearAnswers,
  countAnswers,
  getJoinChannel,
  getNudge,
  getOrganisation,
  initialState,
  listInbox,
  listOrganisations,
  listSubscriptions,
  receiveNext,
  setChannelPaused,
  listQuestions,
  saveAnswers,
  subscribe,
  unsubscribe,
} from '@/lib/api/demo/state';
import { ApiError } from '@/lib/api/types';

const NOW = new Date('2026-03-14T02:00:00.000Z');
const LATER = new Date('2026-03-14T03:00:00.000Z');

const ids = (items: { id: string }[]) => items.map((item) => item.id);

function errorKind(action: () => unknown): string | undefined {
  try {
    action();
  } catch (error) {
    return error instanceof ApiError ? error.kind : `not an ApiError: ${String(error)}`;
  }

  return undefined;
}

describe('subscribing', () => {
  it('starts with no subscriptions and an empty inbox', () => {
    const state = initialState();

    expect(listSubscriptions(state)).toEqual([]);
    expect(listInbox(state)).toEqual([]);
  });

  it('subscribes to the chosen channel only', () => {
    const state = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);

    const channels = getOrganisation(state, ROVERS_SLUG).channels;

    expect(channels.filter((channel) => channel.subscribed).map((channel) => channel.id)).toEqual([
      CHANNELS.fixtures,
    ]);
  });

  it('does not backfill the inbox when someone subscribes', () => {
    const state = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);

    expect(listInbox(state)).toEqual([]);
  });

  it('leaves nudges unpaused for a new subscription', () => {
    const state = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);

    expect(listSubscriptions(state)[0].channels).toMatchObject([
      { id: CHANNELS.fixtures, paused: false },
    ]);
  });

  it('does not subscribe twice or deliver twice when repeated', () => {
    const once = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);
    const twice = subscribe(once, CHANNELS.fixtures, {}, LATER);

    expect(twice.subscriptions).toHaveLength(1);
    expect(listInbox(twice)).toEqual(listInbox(once));
  });

  it('refuses a paused channel and changes nothing', () => {
    const state = initialState();

    expect(errorKind(() => subscribe(state, CHANNELS.canteen, {}, NOW))).toBe(
      'channel_unavailable'
    );
    expect(state).toEqual(initialState());
  });

  it('refuses a channel that does not exist', () => {
    expect(errorKind(() => subscribe(initialState(), '01JNDG0000000000000000ZZ99', {}, NOW))).toBe(
      'channel_unavailable'
    );
  });

  it('groups subscriptions by organisation, each in name order', () => {
    let state = subscribe(initialState(), CHANNELS.wetWeather, {}, NOW);
    state = subscribe(state, CHANNELS.binCollection, {}, NOW);
    state = subscribe(state, CHANNELS.fixtures, {}, NOW);

    expect(
      listSubscriptions(state).map((group) => [
        group.organisation.name,
        group.channels.map((channel) => channel.name),
      ])
    ).toEqual([
      ['Harbour City Rovers FC', ['Fixtures', 'Wet weather']],
      ['Tallow Creek Council', ['Bin collection']],
    ]);
  });
});

describe('answers', () => {
  it('keeps the answers to the channel’s own questions', () => {
    const chosen = [`${QUESTIONS.teams}-1`, `${QUESTIONS.teams}-3`];
    const state = subscribe(initialState(), CHANNELS.fixtures, { [QUESTIONS.teams]: chosen }, NOW);

    expect(state.answers).toEqual({ [QUESTIONS.teams]: chosen });
  });

  it('stores nothing for a question that was skipped', () => {
    const state = subscribe(initialState(), CHANNELS.fixtures, { [QUESTIONS.teams]: [] }, NOW);

    expect(countAnswers(state)).toBe(0);
  });

  it('drops an answer to a question the channel does not ask', () => {
    const state = subscribe(
      initialState(),
      CHANNELS.fixtures,
      { [QUESTIONS.binDay]: [`${QUESTIONS.binDay}-1`] },
      NOW
    );

    expect(state.answers).toEqual({});
  });

  it('leaves an omitted answer unchanged and clears an empty list', () => {
    const chosen = [`${QUESTIONS.teams}-1`];
    const subscribed = subscribe(
      initialState(),
      CHANNELS.fixtures,
      { [QUESTIONS.teams]: chosen },
      NOW
    );

    const omitted = saveAnswers(subscribed, {});
    const cleared = saveAnswers(omitted, { [QUESTIONS.teams]: [] });

    expect(omitted.answers).toEqual({ [QUESTIONS.teams]: chosen });
    expect(cleared.answers).toEqual({});
  });

  it('drops an option the question does not have', () => {
    const state = subscribe(
      initialState(),
      CHANNELS.fixtures,
      { [QUESTIONS.teams]: ['made-up-option'] },
      NOW
    );

    expect(state.answers).toEqual({});
  });

  it('keeps one option for a question that takes one', () => {
    const state = subscribe(
      initialState(),
      CHANNELS.wetWeather,
      { [QUESTIONS.matchDayHelp]: [`${QUESTIONS.matchDayHelp}-1`, `${QUESTIONS.matchDayHelp}-2`] },
      NOW
    );

    expect(state.answers[QUESTIONS.matchDayHelp]).toEqual([`${QUESTIONS.matchDayHelp}-1`]);
  });

  it('removes every answer and keeps the subscriptions when answers are cleared', () => {
    const subscribed = subscribe(
      initialState(),
      CHANNELS.fixtures,
      { [QUESTIONS.teams]: [`${QUESTIONS.teams}-1`] },
      NOW
    );

    const cleared = clearAnswers(subscribed);

    expect(countAnswers(cleared)).toBe(0);
    expect(cleared.subscriptions).toEqual(subscribed.subscriptions);
  });

  it('lists each asked question once, unanswered until it is saved', () => {
    const subscribed = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);
    const listed = listQuestions(subscribed);

    expect(listed.unansweredCount).toBe(1);
    expect(listed.questions).toHaveLength(1);
    expect(listed.questions[0]?.id).toBe(QUESTIONS.teams);
    expect(listed.questions[0]?.answer).toEqual([]);
    expect(listed.questions[0]?.options.at(-1)?.kind).toBe('prefer_not_to_say');
  });

  it('stores Prefer not to say and refuses it with another answer', () => {
    const subscribed = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);
    const declined = `${QUESTIONS.teams}-prefer-not-to-say`;
    const saved = saveAnswers(subscribed, { [QUESTIONS.teams]: [declined] });

    expect(saved.answers[QUESTIONS.teams]).toEqual([declined]);
    expect(listQuestions(saved).unansweredCount).toBe(0);
    expect(() =>
      saveAnswers(saved, { [QUESTIONS.teams]: [declined, `${QUESTIONS.teams}-1`] })
    ).toThrow(ApiError);
  });
});

describe('unsubscribing', () => {
  const answered = () => {
    let state = subscribe(
      initialState(),
      CHANNELS.fixtures,
      { [QUESTIONS.teams]: [`${QUESTIONS.teams}-2`] },
      NOW
    );
    state = subscribe(
      state,
      CHANNELS.wetWeather,
      { [QUESTIONS.matchDayHelp]: [`${QUESTIONS.matchDayHelp}-2`] },
      NOW
    );

    return state;
  };

  it('removes the subscription and leaves the others', () => {
    const state = unsubscribe(answered(), CHANNELS.fixtures);

    expect(state.subscriptions.map((subscription) => subscription.channel)).toEqual([
      CHANNELS.wetWeather,
    ]);
  });

  it('removes the answers only that channel asked for', () => {
    const state = unsubscribe(answered(), CHANNELS.fixtures);

    expect(Object.keys(state.answers)).toEqual([QUESTIONS.matchDayHelp]);
  });

  it('keeps the nudges already received', () => {
    const before = receiveNext(answered(), LATER);

    expect(listInbox(before).length).toBeGreaterThan(0);
    expect(listInbox(unsubscribe(before, CHANNELS.fixtures))).toEqual(listInbox(before));
  });

  it('stops new nudges from that channel', () => {
    const state = receiveNext(unsubscribe(answered(), CHANNELS.fixtures), LATER);

    expect(ids(listInbox(state))).not.toContain(NUDGES.roundEight);
  });
});

describe('pause choices', () => {
  it('changes one channel and not another', () => {
    let state = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);
    state = subscribe(state, CHANNELS.wetWeather, {}, NOW);

    state = setChannelPaused(state, CHANNELS.fixtures, true);

    expect(state.subscriptions).toEqual([
      { channel: CHANNELS.fixtures, paused: true },
      { channel: CHANNELS.wetWeather, paused: false },
    ]);
  });

  it('refuses a channel the person is not subscribed to', () => {
    expect(errorKind(() => setChannelPaused(initialState(), CHANNELS.fixtures, true))).toBe(
      'not_found'
    );
  });
});

describe('delivery', () => {
  it('delivers the next waiting nudge on a refresh, and only once', () => {
    const subscribed = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);

    const refreshed = receiveNext(subscribed, LATER);
    const again = receiveNext(refreshed, LATER);

    expect(ids(listInbox(refreshed))).toEqual([NUDGES.roundEight]);
    expect(listInbox(again)).toEqual(listInbox(refreshed));
  });

  it('delivers nothing on a refresh with no subscriptions', () => {
    expect(listInbox(receiveNext(initialState(), LATER))).toEqual([]);
  });

  it('does not deliver while nudges are paused', () => {
    const subscribed = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);
    const paused = setChannelPaused(subscribed, CHANNELS.fixtures, true);

    expect(listInbox(receiveNext(paused, LATER))).toEqual([]);
  });

  it('delivers again after nudges are resumed', () => {
    const subscribed = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);
    const paused = setChannelPaused(subscribed, CHANNELS.fixtures, true);
    const resumed = setChannelPaused(paused, CHANNELS.fixtures, false);

    expect(ids(listInbox(receiveNext(resumed, LATER)))).toEqual([NUDGES.roundEight]);
  });

  it('delivers a relayed nudge and says which channel passed it on', () => {
    const state = receiveNext(subscribe(initialState(), CHANNELS.clubNews, {}, NOW), LATER);

    expect(listInbox(state).find((item) => item.id === NUDGES.groundClosures)).toMatchObject({
      organisation: { name: 'Harbour District Football Association' },
      sharedVia: { channel: 'Club news', organisation: 'Harbour City Rovers FC' },
    });
  });

  it('delivers a nudge once when it comes through two subscriptions', () => {
    let state = subscribe(initialState(), CHANNELS.clubNews, {}, NOW);
    state = subscribe(state, CHANNELS.associationNotices, {}, NOW);
    state = receiveNext(state, LATER);
    state = receiveNext(state, LATER);

    const received = ids(listInbox(state));

    expect(received.filter((id) => id === NUDGES.groundClosures)).toHaveLength(1);
    expect(received.filter((id) => id === NUDGES.refereeCourse)).toHaveLength(1);
  });

  it('shows a nudge as direct once the person follows its own channel', () => {
    let state = subscribe(initialState(), CHANNELS.clubNews, {}, NOW);
    state = subscribe(state, CHANNELS.associationNotices, {}, LATER);
    state = receiveNext(state, LATER);

    expect(
      listInbox(state).find((item) => item.id === NUDGES.groundClosures)?.sharedVia
    ).toBeNull();
  });

  it('lists the inbox newest first', () => {
    let state = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);
    state = subscribe(state, CHANNELS.wetWeather, {}, NOW);
    state = subscribe(state, CHANNELS.clubNews, {}, NOW);
    state = receiveNext(state, LATER);

    const times = listInbox(state).map((item) => item.receivedAt);

    expect(times).toEqual([...times].sort().reverse());
  });
});

describe('reading a nudge', () => {
  it('opens a nudge that is in the inbox, with the pictures it names', () => {
    const state = receiveNext(subscribe(initialState(), CHANNELS.fixtures, {}, NOW), LATER);

    const nudge = getNudge(state, NUDGES.roundEight);

    expect(nudge.content.schema_version).toBe(1);
    expect(Object.keys(nudge.media)).toHaveLength(0);
    expect(nudge.organisation.slug).toBe(ROVERS_SLUG);
  });

  it('does not open a nudge the person has not received', () => {
    const state = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);

    expect(errorKind(() => getNudge(state, NUDGES.binDayMoves))).toBe('not_found');
  });

  it('does not open a nudge that does not exist', () => {
    expect(errorKind(() => getNudge(initialState(), 'nothing'))).toBe('not_found');
  });
});

describe('discovering', () => {
  it('lists organisations by name and leaves out paused channels', () => {
    const state = initialState();

    expect(listOrganisations(state, {}).map((organisation) => organisation.name)).toEqual([
      'Harbour City Rovers FC',
      'Harbour District Football Association',
      'St Brigid’s Parish',
      'Tallow Creek Community College',
      'Tallow Creek Council',
      'Tallow Creek Landcare',
    ]);
    expect(ids(getOrganisation(state, ROVERS_SLUG).channels)).not.toContain(CHANNELS.canteen);
  });

  it('narrows by category', () => {
    expect(
      listOrganisations(initialState(), { category: 'local_council' }).map(
        (organisation) => organisation.slug
      )
    ).toEqual(['tallow-creek-council']);
  });

  it('finds an organisation by its name or by a live channel’s name, in any case', () => {
    const state = initialState();

    expect(listOrganisations(state, { search: '  ROVERS ' })).toHaveLength(1);
    expect(
      listOrganisations(state, { search: 'bin' }).map((organisation) => organisation.slug)
    ).toEqual(['tallow-creek-council']);
  });

  it('does not find an organisation by a paused channel', () => {
    expect(listOrganisations(initialState(), { search: 'canteen' })).toEqual([]);
  });

  it('counts the channels a person follows at an organisation', () => {
    const state = subscribe(initialState(), CHANNELS.fixtures, {}, NOW);

    expect(listOrganisations(state, { search: 'rovers' })[0].subscribedChannelCount).toBe(1);
  });

  it('does not find an organisation that is not listed', () => {
    expect(errorKind(() => getOrganisation(initialState(), 'no-such-club'))).toBe('not_found');
  });
});

describe('a join link', () => {
  it('leads to the channel, its questions, and what it relays', () => {
    const state = initialState();

    expect(getJoinChannel(state, ROVERS_SLUG, CHANNELS.fixtures)).toMatchObject({
      organisation: { name: 'Harbour City Rovers FC' },
      channel: { name: 'Fixtures', subscribed: false, relaySources: [] },
      questions: [{ id: QUESTIONS.teams, multiple: true }],
      asksQuestions: true,
    });
    expect(getJoinChannel(state, ROVERS_SLUG, CHANNELS.clubNews).asksQuestions).toBe(false);
    expect(getJoinChannel(state, ROVERS_SLUG, CHANNELS.clubNews).channel.relaySources).toEqual([
      {
        channel: 'Association notices',
        organisation: 'Harbour District Football Association',
        icon: 'megaphone',
      },
    ]);
  });

  it('does not subscribe on its own', () => {
    const state = initialState();

    getJoinChannel(state, ROVERS_SLUG, CHANNELS.fixtures);

    expect(state.subscriptions).toEqual([]);
  });

  it('is unavailable for a paused channel', () => {
    expect(errorKind(() => getJoinChannel(initialState(), ROVERS_SLUG, CHANNELS.canteen))).toBe(
      'channel_unavailable'
    );
  });

  it('is unavailable when the channel belongs to another organisation', () => {
    expect(
      errorKind(() => getJoinChannel(initialState(), 'tallow-creek-council', CHANNELS.fixtures))
    ).toBe('channel_unavailable');
  });

  it('is unavailable for a channel that does not exist', () => {
    expect(
      errorKind(() => getJoinChannel(initialState(), ROVERS_SLUG, '01JNDG0000000000000000ZZ99'))
    ).toBe('channel_unavailable');
  });
});
