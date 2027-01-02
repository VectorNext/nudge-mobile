import {
  channels,
  type FixtureChannel,
  type FixtureNudge,
  type FixtureOrganisation,
  media,
  nudges,
  organisations,
  questions,
} from '@/lib/api/demo/fixtures';
import {
  type Answers,
  ApiError,
  type Channel,
  type InboxItem,
  type JoinChannel,
  type NudgeDetail,
  type NudgeMedia,
  type Organisation,
  type OrganisationBranding,
  type OrganisationCategory,
  type OrganisationSummary,
  type RelaySource,
  type SubscriberQuestion,
  type SubscriberQuestions,
  type SubscriptionGroup,
} from '@/lib/api/types';
import type { NudgeBlock } from '@/lib/nudges/types';

/**
 * What the prototype remembers, and every way it can change.
 *
 * It is held in memory and nowhere else, so it is gone when the app reloads.
 * Each function here takes a state and answers a new one or a view of it, and
 * none of them waits, reads a clock, or touches the network. `demo-api.ts`
 * adds the waiting and the failures.
 */
export type Subscription = {
  channel: string;
  paused: boolean;
};

export type Delivery = {
  nudge: string;
  /** UTC, ISO 8601. */
  receivedAt: string;
  /** The subscribed channel that relayed it, or null when it came from its own channel. */
  via: string | null;
};

export type DemoState = {
  subscriptions: Subscription[];
  answers: Answers;
  /** One entry for each nudge, however many channels it came through. */
  inbox: Delivery[];
};

export function initialState(): DemoState {
  return { subscriptions: [], answers: {}, inbox: [] };
}

const channelById = new Map(channels.map((channel) => [channel.id, channel]));
const organisationBySlug = new Map(
  organisations.map((organisation) => [organisation.slug, organisation])
);
const nudgeById = new Map(nudges.map((nudge) => [nudge.id, nudge]));
const questionById = new Map(questions.map((question) => [question.id, question]));

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

function organisationOf(channel: FixtureChannel): FixtureOrganisation {
  const organisation = organisationBySlug.get(channel.organisation);

  if (organisation === undefined) {
    throw new Error(`Channel ${channel.id} names an organisation that is not in the fixtures.`);
  }

  return organisation;
}

function liveChannel(id: string): FixtureChannel {
  const channel = channelById.get(id);

  if (channel === undefined || channel.status !== 'live') {
    throw new ApiError('channel_unavailable', 'This channel is not taking subscribers.');
  }

  return channel;
}

const isSubscribed = (state: DemoState, channelId: string): boolean =>
  state.subscriptions.some((subscription) => subscription.channel === channelId);

const brandingOf = (organisation: FixtureOrganisation): OrganisationBranding => ({
  slug: organisation.slug,
  name: organisation.name,
  logo: organisation.logo,
});

function relaySourcesOf(channel: FixtureChannel): RelaySource[] {
  return channel.relays.flatMap((id) => {
    const source = channelById.get(id);

    // A paused source sends nothing, so it is not disclosed.
    return source === undefined || source.status !== 'live'
      ? []
      : [{ channel: source.name, organisation: organisationOf(source).name, icon: source.icon }];
  });
}

const channelView = (state: DemoState, channel: FixtureChannel): Channel => ({
  id: channel.id,
  name: channel.name,
  description: channel.description,
  icon: channel.icon,
  relaySources: relaySourcesOf(channel),
  subscribed: isSubscribed(state, channel.id),
});

const liveChannelsOf = (slug: string): FixtureChannel[] =>
  channels.filter((channel) => channel.organisation === slug && channel.status === 'live');

function summaryOf(state: DemoState, organisation: FixtureOrganisation): OrganisationSummary {
  return {
    ...brandingOf(organisation),
    category: organisation.category,
    description: organisation.description,
    banner: organisation.banner,
    subscribedChannelCount: liveChannelsOf(organisation.slug).filter((channel) =>
      isSubscribed(state, channel.id)
    ).length,
  };
}

/** Keeps the answers a channel asks for, and only options its questions have. */
function acceptedAnswers(channel: FixtureChannel, answers: Answers): Answers {
  const accepted: Answers = {};

  for (const questionId of channel.questions) {
    const question = questionById.get(questionId);
    const chosen = answers[questionId] ?? [];

    if (question === undefined) {
      continue;
    }

    const known = question.options.map((option) => option.id).filter((id) => chosen.includes(id));
    const declined = question.options.find((option) => option.kind === 'prefer_not_to_say');
    const mixed = declined !== undefined && known.includes(declined.id) && known.length > 1;
    const kept = mixed ? [] : question.multiple ? known : known.slice(0, 1);

    if (kept.length > 0) {
      accepted[questionId] = kept;
    }
  }

  return accepted;
}

/** Adds a nudge to an inbox once. A copy that came direct wins over a relayed one. */
function deliver(inbox: Delivery[], delivery: Delivery): Delivery[] {
  const existing = inbox.find((entry) => entry.nudge === delivery.nudge);

  if (existing === undefined) {
    return [...inbox, delivery];
  }

  if (existing.via !== null && delivery.via === null) {
    return inbox.map((entry) => (entry === existing ? { ...entry, via: null } : entry));
  }

  return inbox;
}

/** A subscribed channel and the channels it relays, each with the channel it arrives through. */
function sourcesOf(channel: FixtureChannel): { source: string; via: string | null }[] {
  return [
    { source: channel.id, via: null },
    ...channel.relays
      .filter((id) => channelById.get(id)?.status === 'live')
      .map((id) => ({ source: id, via: channel.id })),
  ];
}

const nudgesOf = (channelId: string): FixtureNudge[] =>
  nudges.filter((nudge) => nudge.channel === channelId);

/**
 * Subscribes to one live channel and stores the answers given to its
 * questions. Joining never puts earlier nudges in the inbox.
 */
export function subscribe(
  state: DemoState,
  channelId: string,
  answers: Answers,
  now: Date
): DemoState {
  void now;
  const channel = liveChannel(channelId);

  return {
    subscriptions: isSubscribed(state, channelId)
      ? state.subscriptions
      : [...state.subscriptions, { channel: channelId, paused: false }],
    answers: { ...state.answers, ...acceptedAnswers(channel, answers) },
    inbox: state.inbox,
  };
}

const askedQuestionIds = (state: DemoState): Set<string> =>
  new Set(
    state.subscriptions.flatMap((subscription) => channelById.get(subscription.channel)?.questions ?? [])
  );

/**
 * Questions asked on a channel this person follows, once each.
 */
export function listQuestions(state: DemoState): SubscriberQuestions {
  const asked = askedQuestionIds(state);
  const rows: SubscriberQuestion[] = [];

  for (const question of questions) {
    if (!asked.has(question.id)) {
      continue;
    }

    const channelNames = channels
      .filter(
        (channel) =>
          channel.questions.includes(question.id) && isSubscribed(state, channel.id)
      )
      .map((channel) => channel.name)
      .sort((left, right) => left.localeCompare(right));
    const organisation = organisationBySlug.get(
      channels.find((channel) => channel.questions.includes(question.id))?.organisation ?? ''
    );

    if (organisation === undefined) {
      continue;
    }

    rows.push({
      ...question,
      organisation: { ...brandingOf(organisation), category: organisation.category },
      channels: channelNames,
      answer: state.answers[question.id] ?? [],
    });
  }

  rows.sort((left, right) => left.text.localeCompare(right.text) || left.id.localeCompare(right.id));

  return {
    unansweredCount: rows.filter((row) => row.answer.length === 0).length,
    questions: rows,
  };
}

/**
 * Saves answers to questions this person is asked. An omitted question is left
 * unchanged. An empty list clears that answer.
 */
export function saveAnswers(state: DemoState, answers: Answers): DemoState {
  const asked = askedQuestionIds(state);
  const next = { ...state.answers };

  for (const questionId of Object.keys(answers)) {
    if (!asked.has(questionId)) {
      throw new ApiError('invalid', 'This question is not one you are asked.');
    }

    const question = questionById.get(questionId);
    const chosen = answers[questionId] ?? [];

    if (chosen.length === 0) {
      delete next[questionId];
      continue;
    }

    if (question === undefined) {
      throw new ApiError('invalid', 'This question is not one you are asked.');
    }

    const known = question.options.map((option) => option.id).filter((id) => chosen.includes(id));
    const declined = question.options.find((option) => option.kind === 'prefer_not_to_say');

    if (declined !== undefined && known.includes(declined.id) && known.length > 1) {
      throw new ApiError('invalid', 'Prefer not to say cannot be chosen with another answer.');
    }

    const kept = question.multiple ? known : known.slice(0, 1);

    if (kept.length === 0 || kept.length !== chosen.length) {
      throw new ApiError('invalid', 'Choose an answer from this question.');
    }

    next[questionId] = kept;
  }

  return { ...state, answers: next };
}

/**
 * Leaves a channel. Answers to questions that no remaining subscription asks
 * are removed with it. Nudges already received stay in the inbox.
 */
export function unsubscribe(state: DemoState, channelId: string): DemoState {
  const subscriptions = state.subscriptions.filter(
    (subscription) => subscription.channel !== channelId
  );
  const stillAsked = new Set(
    subscriptions.flatMap((subscription) => channelById.get(subscription.channel)?.questions ?? [])
  );

  return {
    subscriptions,
    answers: Object.fromEntries(
      Object.entries(state.answers).filter(([question]) => stillAsked.has(question))
    ),
    inbox: state.inbox,
  };
}

export function setChannelPaused(state: DemoState, channelId: string, paused: boolean): DemoState {
  if (!isSubscribed(state, channelId)) {
    throw new ApiError('not_found', 'You are not subscribed to this channel.');
  }

  return {
    ...state,
    subscriptions: state.subscriptions.map((subscription) =>
      subscription.channel === channelId ? { ...subscription, paused } : subscription
    ),
  };
}

/**
 * Delivers the next waiting nudge of each subscribed channel, and of each
 * channel one of them relays. A nudge that two subscriptions both carry
 * arrives once.
 */
export function receiveNext(state: DemoState, now: Date): DemoState {
  let inbox = state.inbox;

  for (const subscription of state.subscriptions) {
    const channel = channelById.get(subscription.channel);

    if (subscription.paused || channel === undefined || channel.status !== 'live') {
      continue;
    }

    for (const { source, via } of sourcesOf(channel)) {
      const next = nudgesOf(source).find(
        (nudge) =>
          nudge.arrives === 'refresh' && !state.inbox.some((entry) => entry.nudge === nudge.id)
      );

      if (next !== undefined) {
        inbox = deliver(inbox, { nudge: next.id, receivedAt: now.toISOString(), via });
      }
    }
  }

  return inbox === state.inbox ? state : { ...state, inbox };
}

export function clearAnswers(state: DemoState): DemoState {
  return { ...state, answers: {} };
}

export function countAnswers(state: DemoState): number {
  return Object.keys(state.answers).length;
}

/** Organisations with a live channel, by name, narrowed by a search and a category. */
export function listOrganisations(
  state: DemoState,
  filter: { search?: string; category?: OrganisationCategory | null }
): OrganisationSummary[] {
  const search = (filter.search ?? '').trim().toLowerCase();

  return organisations
    .filter((organisation) => {
      const live = liveChannelsOf(organisation.slug);

      if (live.length === 0) {
        return false;
      }

      if (filter.category != null && organisation.category !== filter.category) {
        return false;
      }

      return (
        search === '' ||
        organisation.name.toLowerCase().includes(search) ||
        live.some((channel) => channel.name.toLowerCase().includes(search))
      );
    })
    .sort(byName)
    .map((organisation) => summaryOf(state, organisation));
}

export function getOrganisation(state: DemoState, slug: string): Organisation {
  const organisation = organisationBySlug.get(slug);

  if (organisation === undefined || liveChannelsOf(slug).length === 0) {
    throw new ApiError('not_found', 'This organisation is not on Nudge.');
  }

  return {
    ...summaryOf(state, organisation),
    channels: liveChannelsOf(slug).map((channel) => channelView(state, channel)),
    affiliates: [],
  };
}

/** What a join link leads to. A paused channel, or one of another organisation, is unavailable. */
export function getJoinChannel(
  state: DemoState,
  organisationSlug: string,
  channelId: string
): JoinChannel {
  const channel = liveChannel(channelId);

  if (channel.organisation !== organisationSlug) {
    throw new ApiError('channel_unavailable', 'This channel is not taking subscribers.');
  }

  const questions = channel.questions.flatMap((id) => {
    const question = questionById.get(id);

    return question === undefined ? [] : [{ ...question }];
  });

  return {
    organisation: brandingOf(organisationOf(channel)),
    channel: channelView(state, channel),
    questions,
    asksQuestions: questions.length > 0,
  };
}

export function listSubscriptions(state: DemoState): SubscriptionGroup[] {
  const groups = new Map<string, SubscriptionGroup>();

  for (const subscription of state.subscriptions) {
    const channel = channelById.get(subscription.channel);

    if (channel === undefined) {
      continue;
    }

    const organisation = organisationOf(channel);
    const group = groups.get(organisation.slug) ?? {
      organisation: brandingOf(organisation),
      channels: [],
    };

    group.channels.push({
      id: channel.id,
      name: channel.name,
      icon: channel.icon,
      relaySources: relaySourcesOf(channel),
      paused: subscription.paused,
    });
    groups.set(organisation.slug, group);
  }

  return [...groups.values()]
    .map((group) => ({ ...group, channels: [...group.channels].sort(byName) }))
    .sort((a, b) => byName(a.organisation, b.organisation));
}

function inboxItem(delivery: Delivery, nudge: FixtureNudge): InboxItem {
  const channel = channelById.get(nudge.channel);
  const relay = delivery.via === null ? undefined : channelById.get(delivery.via);

  if (channel === undefined) {
    throw new Error(`Nudge ${nudge.id} names a channel that is not in the fixtures.`);
  }

  return {
    id: nudge.id,
    title: nudge.title,
    preview: nudge.preview,
    types: nudge.types,
    receivedAt: delivery.receivedAt,
    organisation: brandingOf(organisationOf(channel)),
    sharedVia:
      relay === undefined
        ? null
        : { channel: relay.name, organisation: organisationOf(relay).name },
  };
}

/** The inbox, newest first. */
export function listInbox(state: DemoState): InboxItem[] {
  return state.inbox
    .flatMap((delivery) => {
      const nudge = nudgeById.get(delivery.nudge);

      return nudge === undefined ? [] : [inboxItem(delivery, nudge)];
    })
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt) || a.id.localeCompare(b.id));
}

/** The media ids a document's image blocks name, at any depth. */
function mediaIn(blocks: NudgeBlock[]): string[] {
  return blocks.flatMap((block) => {
    switch (block.type) {
      case 'image':
        return [block.media];
      case 'group':
        return mediaIn(block.blocks);
      case 'columns':
        return block.columns.flatMap((column) => mediaIn(column.blocks));
      default:
        return [];
    }
  });
}

/** A nudge this person received. One they did not receive is not found, whether or not it exists. */
export function getNudge(state: DemoState, id: string): NudgeDetail {
  const delivery = state.inbox.find((entry) => entry.nudge === id);
  const nudge = nudgeById.get(id);
  const channel = nudge === undefined ? undefined : channelById.get(nudge.channel);

  if (delivery === undefined || nudge === undefined || channel === undefined) {
    throw new ApiError('not_found', 'This nudge is not in your inbox.');
  }

  const pictures: Record<string, NudgeMedia> = {};

  for (const mediaId of mediaIn(nudge.content.blocks)) {
    if (mediaId in media) {
      pictures[mediaId] = media[mediaId];
    }
  }

  return {
    ...inboxItem(delivery, nudge),
    organisationBanner: organisationOf(channel).banner,
    content: nudge.content,
    media: pictures,
  };
}
