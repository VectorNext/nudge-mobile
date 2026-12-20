import type { NudgeDocument } from '@/lib/nudges/types';

/**
 * What the screens ask for, and the shapes they get back.
 *
 * This is the boundary between the screens and wherever the data comes from.
 * In the prototype it comes from `lib/api/demo`, in memory. None of these
 * shapes is the mobile API contract. That contract is
 * nudge-web/resources/schemas/openapi.json, and today it covers registering a
 * subscriber, renewing tokens, and deleting. It has no route for
 * organisations, subscriptions, or the inbox. When those routes exist, write
 * the client against the contract and change these shapes to match it.
 *
 * Nothing here carries a subscriber id or a device id. A real client acts as
 * the subscriber of its token.
 */

/** A picture bundled with the app in the prototype. A URL once the API serves media. */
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
  channel: string;
  organisation: string;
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

/** An organisation's page. `channels` holds its live channels only. */
export type Organisation = OrganisationSummary & {
  channels: Channel[];
};

export type QuestionOption = {
  id: string;
  label: string;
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

/** What a person sees before they subscribe to a channel. */
export type JoinChannel = {
  organisation: OrganisationBranding;
  channel: Channel;
  questions: Question[];
};

export type SubscribedChannel = {
  id: string;
  name: string;
  icon: string;
  relaySources: RelaySource[];
  notifications: boolean;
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
  subscribe(channelId: string, answers: Answers): Promise<void>;

  unsubscribe(channelId: string): Promise<void>;

  listSubscriptions(): Promise<SubscriptionGroup[]>;

  setChannelNotifications(channelId: string, enabled: boolean): Promise<void>;

  /** Newest first. `refresh` asks for anything sent since the last call. */
  listInbox(options?: { refresh?: boolean }): Promise<InboxItem[]>;

  /** A nudge in this person's inbox. Rejects with `not_found` for any other. */
  getNudge(id: string): Promise<NudgeDetail>;

  /** How many questions this person has an answer stored for. */
  countAnswers(): Promise<number>;

  /** Removes every answer this person gave. Their subscriptions stay. */
  clearAnswers(): Promise<void>;
}
