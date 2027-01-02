import type { NudgeDocument } from '@/lib/nudges/types';

/**
 * What the screens ask for, and the shapes they get back.
 *
 * This is the boundary between the screens and the live `/api/v1` client.
 * The contract is nudge-web/resources/schemas/openapi.json.
 *
 * Nothing here carries a subscriber id or a device id. The client acts as
 * the subscriber of its token.
 */

/** A picture. The live API serves a URL. Sample fixtures still use a bundled file. */
export type ImageAsset = number | { uri: string };

/** Matches App\Enums\NudgeType in nudge-web. */
export type NudgeType = 'announcement' | 'news' | 'event' | 'promotion' | 'coupon';

/** Matches App\Enums\OrganisationCategory in nudge-web. */
export type OrganisationCategory =
  | 'local_council'
  | 'sports_and_recreation'
  | 'faith_and_community'
  | 'community_group'
  | 'education';

/** Matches App\Enums\QuestionType in nudge-web. */
export type QuestionType = 'true_false' | 'checkbox' | 'radio' | 'dropdown';

/** Matches App\Enums\QuestionOptionKind in nudge-web. */
export type QuestionOptionKind = 'choice' | 'prefer_not_to_say';

export type OrganisationBranding = {
  slug: string;
  name: string;
  logo: ImageAsset | null;
};

export type OrganisationSummary = OrganisationBranding & {
  category: OrganisationCategory;
  description: string | null;
  banner: ImageAsset | null;
  /** How many of its live channels this person follows. */
  subscribedChannelCount: number;
};

/** Another organisation's channel whose nudges a channel also carries. */
export type RelaySource = {
  id?: string;
  channel: string;
  organisation: string;
  /** A key in `lib/icons.ts`. Set on a channel's relay sources. */
  icon?: string;
  accepted?: boolean;
};

export type Channel = {
  id: string;
  name: string;
  description: string | null;
  /** A key in `lib/icons.ts`. */
  icon: string;
  relaySources: RelaySource[];
  subscribed: boolean;
};

/** Another organisation this one has agreed to work with. */
export type Affiliate = OrganisationBranding & {
  category: OrganisationCategory;
  description: string | null;
};

/** An organisation's page. `channels` holds its live channels only. */
export type Organisation = OrganisationSummary & {
  channels: Channel[];
  affiliates: Affiliate[];
};

export type QuestionOption = {
  id: string;
  label: string;
  kind: QuestionOptionKind;
};

export type Question = {
  id: string;
  text: string;
  type: QuestionType;
  /** Whether more than one option can be chosen. Always true for a checkbox. */
  multiple: boolean;
  options: QuestionOption[];
};

/** The chosen option ids for each question id. A question left out was skipped. */
export type Answers = Record<string, string[]>;

/** A question this person is asked, with their current answer. */
export type SubscriberQuestion = Question & {
  organisation: OrganisationBranding & { category: OrganisationCategory };
  /** Names of the followed channels that ask it. */
  channels: string[];
  /** Chosen option ids. Empty when the question is unanswered. */
  answer: string[];
};

export type SubscriberQuestions = {
  unansweredCount: number;
  questions: SubscriberQuestion[];
};

/** What a person sees before they subscribe to a channel. */
export type JoinChannel = {
  organisation: OrganisationBranding;
  channel: Channel;
  questions: Question[];
  /** Whether the channel asks a question. */
  asksQuestions: boolean;
};

export type SubscribedChannel = {
  id: string;
  name: string;
  icon: string;
  relaySources: RelaySource[];
  /** True while new nudges from this channel are paused. */
  paused: boolean;
};

export type SubscriptionGroup = {
  organisation: OrganisationBranding;
  channels: SubscribedChannel[];
};

export type InboxItem = {
  id: string;
  title: string;
  preview: string;
  types: NudgeType[];
  /** UTC, ISO 8601. */
  receivedAt: string;
  /** The organisation that wrote the nudge. */
  organisation: OrganisationBranding;
  /**
   * Set when the nudge reached this person only through a relay: the channel
   * they follow that passed it on.
   */
  sharedVia: RelaySource | null;
};

export type NudgeMedia = {
  source: ImageAsset;
  width: number;
  height: number;
};

export type SubscriberGender =
  'woman' | 'man' | 'non_binary' | 'different_term' | 'prefer_not_to_say';

export type SubscriberRegion =
  'AU-NSW' | 'AU-VIC' | 'AU-QLD' | 'AU-SA' | 'AU-WA' | 'AU-TAS' | 'AU-NT' | 'AU-ACT';

export type SubscriberProfile = {
  postcode: string | null;
  birth_year: number | null;
  gender: SubscriberGender | null;
  region_code: SubscriberRegion | null;
};

/** Fields present are saved. A null clears that field. An omitted key is left unchanged. */
export type SubscriberProfileUpdate = {
  postcode?: string | null;
  birth_year?: number | null;
  gender?: SubscriberGender | null;
  region_code?: SubscriberRegion | null;
};

export type NudgeDetail = InboxItem & {
  organisationBanner: ImageAsset | null;
  content: NudgeDocument;
  /** The pictures the document's image blocks name, by media id. */
  media: Record<string, NudgeMedia>;
};

export type ApiErrorKind =
  /** The phone could not reach Nudge. Trying again may work. */
  | 'offline'
  /** There is no such organisation or nudge for this person. */
  | 'not_found'
  /** The channel does not exist, or is paused, so nobody can subscribe to it. */
  | 'channel_unavailable'
  /** Renewal itself failed. Do not register again unless the person starts over. */
  | 'unauthenticated'
  /** The request was refused because a field was invalid. */
  | 'invalid'
  /** Anything else. */
  | 'unexpected';

export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface NudgeApi {
  /** Organisations with a live channel, by name. */
  listOrganisations(filter: {
    search?: string;
    category?: OrganisationCategory | null;
  }): Promise<OrganisationSummary[]>;

  getOrganisation(slug: string): Promise<Organisation>;

  /** Rejects with `channel_unavailable` for a paused or unknown channel. */
  getJoinChannel(organisationSlug: string, channelId: string): Promise<JoinChannel>;

  /** Subscribes to one channel. It never subscribes to the organisation's other channels. */
  subscribe(channelId: string, answers: Answers, relays?: string[]): Promise<void>;

  /** Questions asked on a channel this person follows, once each. */
  listQuestions(): Promise<SubscriberQuestions>;

  /**
   * Saves answers to questions this person is asked. An omitted question is
   * left unchanged. An empty list clears that answer.
   */
  saveAnswers(answers: Answers): Promise<void>;

  /** Replaces the relay sources accepted on a channel this person already follows. */
  updateRelays?(channelId: string, relays: string[]): Promise<void>;

  /** Deletes this subscriber on the server, then clears local credentials. */
  deleteSubscriber?(): Promise<void>;

  unsubscribe(channelId: string): Promise<void>;

  listSubscriptions(): Promise<SubscriptionGroup[]>;

  setChannelPaused(channelId: string, paused: boolean): Promise<void>;

  /** Newest first. `refresh` asks for anything sent since the last call. */
  listInbox(options?: { refresh?: boolean }): Promise<InboxItem[]>;

  /** A nudge in this person's inbox. Rejects with `not_found` for any other. */
  getNudge(id: string): Promise<NudgeDetail>;

  /** How many questions this person has an answer stored for. */
  countAnswers(): Promise<number>;

  /** Removes every answer this person gave. Their subscriptions stay. */
  clearAnswers(): Promise<void>;

  /** This subscriber's optional profile fields, or null when none are stored. */
  getProfile(): Promise<SubscriberProfile>;

  /** Saves the fields present, or clears a field when its value is null. */
  updateProfile(profile: SubscriberProfileUpdate): Promise<SubscriberProfile>;
}
