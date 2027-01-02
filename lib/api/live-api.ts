import { Platform } from 'react-native';

import {
  clearCredentials,
  type Credentials,
  readCredentials,
  writeCredentials,
} from '@/lib/credentials';
import {
  ApiError,
  type Affiliate,
  type Answers,
  type Channel,
  type ImageAsset,
  type InboxItem,
  type JoinChannel,
  type NudgeApi,
  type NudgeDetail,
  type NudgeMedia,
  type Organisation,
  type OrganisationBranding,
  type OrganisationCategory,
  type OrganisationSummary,
  type Question,
  type QuestionType,
  type SubscriberQuestion,
  type SubscriberQuestions,
  type RelaySource,
  type SubscribedChannel,
  type SubscriberGender,
  type SubscriberProfile,
  type SubscriberProfileUpdate,
  type SubscriberRegion,
  type SubscriptionGroup,
} from '@/lib/api/types';
import type { NudgeDocument } from '@/lib/nudges/types';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://nudge.test/api/v1';

type Json = Record<string, unknown>;

function image(value: unknown): ImageAsset | null {
  if (
    value !== null &&
    typeof value === 'object' &&
    'url' in value &&
    typeof value.url === 'string'
  ) {
    return { uri: value.url };
  }

  return null;
}

function branding(value: Json): OrganisationBranding {
  return {
    slug: String(value.slug ?? ''),
    name: String(value.name ?? ''),
    logo: image(value.logo),
  };
}

function relaySources(value: unknown): RelaySource[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((source) => {
    const row = source as Json;

    return {
      id: typeof row.id === 'string' ? row.id : undefined,
      channel: String(row.channel ?? ''),
      organisation: String(row.organisation ?? ''),
      icon: typeof row.icon === 'string' ? row.icon : undefined,
      accepted: typeof row.accepted === 'boolean' ? row.accepted : undefined,
    };
  });
}

function affiliate(value: Json): Affiliate {
  return {
    ...branding(value),
    category: value.category as OrganisationCategory,
    description: typeof value.description === 'string' ? value.description : null,
  };
}

function channel(value: Json): Channel {
  return {
    id: String(value.id ?? ''),
    name: String(value.name ?? ''),
    description: typeof value.description === 'string' ? value.description : null,
    icon: String(value.icon ?? ''),
    relaySources: relaySources(value.relay_sources),
    subscribed: value.subscribed === true,
  };
}

function questions(value: unknown): Question[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => {
    const row = item as Json;

    return {
      id: String(row.id ?? ''),
      text: String(row.text ?? ''),
      type: row.type as QuestionType,
      multiple: row.multiple === true,
      options: Array.isArray(row.options)
        ? row.options.map((option) => {
            const choice = option as Json;

            return {
              id: String(choice.id ?? ''),
              label: String(choice.label ?? ''),
              kind: choice.kind === 'prefer_not_to_say' ? 'prefer_not_to_say' : 'choice',
            };
          })
        : [],
    };
  });
}

/**
 * The live mobile API. Screens keep using NudgeApi. Tokens stay in secure
 * storage and are never written to a log.
 */
export class LiveApi implements NudgeApi {
  private version = 0;
  private readonly listeners = new Set<() => void>();
  private credentials: Credentials | null = null;
  private loaded = false;
  private loading: Promise<void> | null = null;
  private renewal: Promise<void> | null = null;

  onChange = (listener: () => void): (() => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  getVersion = (): number => this.version;

  getConnection = (): 'online' | 'offline' => 'online';

  async restore(): Promise<boolean> {
    await this.load();

    return this.credentials !== null;
  }

  async ensureRegistered(): Promise<void> {
    await this.load();

    if (this.credentials !== null) {
      return;
    }

    const platform = Platform.OS === 'android' ? 'android' : 'ios';
    const response = await this.send('POST', '/subscriber/register', { platform }, null);
    const data = (response.data ?? {}) as Json;
    const credentials = data.credentials as Credentials | undefined;

    if (credentials === undefined) {
      throw new ApiError('unexpected', 'Nudge did not return credentials.');
    }

    await writeCredentials(credentials);
    this.credentials = credentials;
  }

  async deleteSubscriber(): Promise<void> {
    await this.load();

    if (this.credentials === null) {
      return;
    }

    try {
      await this.deleteOnServer();
    } catch (error) {
      if (!(error instanceof ApiError) || error.kind !== 'unauthenticated') {
        throw error;
      }
    }

    await clearCredentials();
    this.credentials = null;
    this.changed();
  }

  listOrganisations(filter: {
    search?: string;
    category?: OrganisationCategory | null;
  }): Promise<OrganisationSummary[]> {
    const query = new URLSearchParams();

    if (filter.search) {
      query.set('search', filter.search);
    }

    if (filter.category) {
      query.set('category', filter.category);
    }

    const suffix = query.size > 0 ? `?${query.toString()}` : '';

    return this.request('GET', `/organisations${suffix}`).then((body) =>
      ((body.data as Json[]) ?? []).map((row) => ({
        ...branding(row),
        category: row.category as OrganisationCategory,
        description: typeof row.description === 'string' ? row.description : null,
        banner: image(row.banner),
        subscribedChannelCount: Number(row.subscribed_channel_count ?? 0),
      }))
    );
  }

  getOrganisation(slug: string): Promise<Organisation> {
    return this.request('GET', `/organisations/${slug}`).then((body) => {
      const row = body.data as Json;

      return {
        ...branding(row),
        category: row.category as OrganisationCategory,
        description: typeof row.description === 'string' ? row.description : null,
        banner: image(row.banner),
        subscribedChannelCount: Number(row.subscribed_channel_count ?? 0),
        channels: ((row.channels as Json[]) ?? []).map(channel),
        affiliates: ((row.affiliates as Json[]) ?? []).map(affiliate),
      };
    });
  }

  async getJoinChannel(organisationSlug: string, channelId: string): Promise<JoinChannel> {
    try {
      const body = await this.request(
        'GET',
        `/organisations/${organisationSlug}/channels/${channelId}`
      );
      const row = body.data as Json;

      return {
        organisation: branding(row.organisation as Json),
        channel: channel(row.channel as Json),
        questions: questions(row.questions),
        asksQuestions: row.asks_questions === true,
      };
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'not_found') {
        throw new ApiError('channel_unavailable', 'This channel is not taking subscribers.');
      }

      throw error;
    }
  }

  async subscribe(channelId: string, answers: Answers, relays: string[] = []): Promise<void> {
    void answers;
    await this.request('POST', `/me/channels/${channelId}/subscription`, { relays });
    this.changed();
  }

  listQuestions(): Promise<SubscriberQuestions> {
    return this.request('GET', '/me/questions').then((body) => {
      const data = (body.data ?? {}) as Json;
      const rows = Array.isArray(data.questions) ? data.questions : [];

      return {
        unansweredCount: typeof data.unanswered_count === 'number' ? data.unanswered_count : 0,
        questions: rows.map((item) => this.subscriberQuestion(item as Json)),
      };
    });
  }

  async saveAnswers(answers: Answers): Promise<void> {
    await this.request('PUT', '/me/answers', { answers });
    this.changed();
  }

  async unsubscribe(channelId: string): Promise<void> {
    await this.request('DELETE', `/me/channels/${channelId}/subscription`);
    this.changed();
  }

  listSubscriptions(): Promise<SubscriptionGroup[]> {
    return this.request('GET', '/me/subscriptions').then((body) =>
      ((body.data as Json[]) ?? []).map((group) => ({
        organisation: branding(group.organisation as Json),
        channels: ((group.channels as Json[]) ?? []).map((row): SubscribedChannel => ({
          id: String(row.id ?? ''),
          name: String(row.name ?? ''),
          icon: String(row.icon ?? ''),
          relaySources: relaySources(row.relay_sources),
          paused: row.paused === true,
        })),
      }))
    );
  }

  async setChannelPaused(channelId: string, paused: boolean): Promise<void> {
    await this.request('PUT', `/me/channels/${channelId}/subscription`, { paused });
    this.changed();
  }

  async updateRelays(channelId: string, relays: string[]): Promise<void> {
    await this.request('PUT', `/me/channels/${channelId}/relays`, { relays });
    this.changed();
  }

  getProfile(): Promise<SubscriberProfile> {
    return this.request('GET', '/me/profile').then((body) => this.profile(body));
  }

  updateProfile(profile: SubscriberProfileUpdate): Promise<SubscriberProfile> {
    return this.request('PUT', '/me/profile', profile).then((body) => {
      this.changed();

      return this.profile(body);
    });
  }

  async listInbox(): Promise<InboxItem[]> {
    const items: InboxItem[] = [];
    let cursor: string | null = null;

    do {
      const suffix = cursor === null ? '' : `?cursor=${encodeURIComponent(cursor)}`;
      const body = await this.request('GET', `/me/inbox${suffix}`);
      items.push(...((body.data as Json[]) ?? []).map((row) => this.inboxItem(row)));
      cursor = typeof body.next_cursor === 'string' ? body.next_cursor : null;
    } while (cursor !== null);

    return items;
  }

  getNudge(id: string): Promise<NudgeDetail> {
    return this.request('GET', `/me/inbox/${id}`).then((body) => {
      const row = body.data as Json;
      const media: Record<string, NudgeMedia> = {};
      const images = (row.media ?? {}) as Record<string, Json>;

      for (const [mediaId, picture] of Object.entries(images)) {
        media[mediaId] = {
          source: { uri: String(picture.url ?? '') },
          width: Number(picture.width ?? 0),
          height: Number(picture.height ?? 0),
        };
      }

      return {
        ...this.inboxItem(row),
        organisationBanner: image(row.organisation_banner),
        content: row.content as NudgeDocument,
        media,
      };
    });
  }

  countAnswers(): Promise<number> {
    return Promise.resolve(0);
  }

  async clearAnswers(): Promise<void> {
    // Live answer writes stay closed.
  }

  private inboxItem(row: Json): InboxItem {
    const shared = row.shared_via as Json | null;

    return {
      id: String(row.id ?? ''),
      title: String(row.title ?? ''),
      preview: String(row.preview ?? ''),
      types: Array.isArray(row.types) ? (row.types as InboxItem['types']) : [],
      receivedAt: String(row.received_at ?? ''),
      organisation: branding(row.organisation as Json),
      sharedVia:
        shared === null || shared === undefined
          ? null
          : {
              channel: String(shared.channel ?? ''),
              organisation: String(shared.organisation ?? ''),
            },
    };
  }

  private subscriberQuestion(row: Json): SubscriberQuestion {
    const organisation = (row.organisation ?? {}) as Json;

    return {
      id: String(row.id ?? ''),
      text: String(row.text ?? ''),
      type: row.type as QuestionType,
      multiple: row.multiple === true,
      organisation: {
        ...branding(organisation),
        category: organisation.category as OrganisationCategory,
      },
      channels: Array.isArray(row.channels) ? row.channels.map((name) => String(name)) : [],
      options: questions([{ ...row, options: row.options }])[0]?.options ?? [],
      answer: Array.isArray(row.answer) ? row.answer.map((id) => String(id)) : [],
    };
  }

  private profile(body: Json): SubscriberProfile {
    const data = (body.data ?? {}) as Json;
    const gender = typeof data.gender === 'string' ? data.gender : null;
    const region = typeof data.region_code === 'string' ? data.region_code : null;

    return {
      postcode: typeof data.postcode === 'string' ? data.postcode : null,
      birth_year: typeof data.birth_year === 'number' ? data.birth_year : null,
      gender: gender as SubscriberGender | null,
      region_code: region as SubscriberRegion | null,
    };
  }

  private async load(): Promise<void> {
    if (this.loaded) {
      return;
    }

    if (this.loading === null) {
      this.loading = readCredentials()
        .then((credentials) => {
          this.credentials = credentials;
          this.loaded = true;
        })
        .catch((error: unknown) => {
          this.loading = null;
          throw error;
        });
    }

    await this.loading;
  }

  private async request(method: string, path: string, body?: Json): Promise<Json> {
    await this.load();

    if (this.credentials === null) {
      throw new ApiError('unauthenticated', 'This phone is no longer signed in.');
    }

    try {
      return await this.send(method, path, body, this.credentials.access_token);
    } catch (error) {
      if (!(error instanceof ApiError) || error.kind !== 'unauthenticated') {
        throw error;
      }

      await this.renew();

      if (this.credentials === null) {
        throw new ApiError('unauthenticated', 'This phone is no longer signed in.');
      }

      return this.send(method, path, body, this.credentials.access_token);
    }
  }

  private async deleteOnServer(): Promise<void> {
    if (this.credentials === null) {
      return;
    }

    try {
      await this.send('DELETE', '/me', undefined, this.credentials.access_token);
    } catch (error) {
      if (!(error instanceof ApiError) || error.kind !== 'unauthenticated') {
        throw error;
      }

      await this.renew();

      if (this.credentials === null) {
        return;
      }

      try {
        await this.send('DELETE', '/me', undefined, this.credentials.access_token);
      } catch (retry) {
        if (!(retry instanceof ApiError) || retry.kind !== 'unauthenticated') {
          throw retry;
        }
      }
    }
  }

  private async renew(): Promise<void> {
    if (this.renewal !== null) {
      await this.renewal;

      return;
    }

    this.renewal = this.performRenewal().finally(() => {
      this.renewal = null;
    });

    await this.renewal;
  }

  private async performRenewal(): Promise<void> {
    await this.load();

    if (this.credentials === null) {
      throw new ApiError('unauthenticated', 'This phone is no longer signed in.');
    }

    try {
      const body = await this.send(
        'POST',
        '/me/token/renew',
        undefined,
        this.credentials.renewal_token
      );
      const credentials = ((body.data as Json)?.credentials ?? null) as Credentials | null;

      if (credentials === null) {
        throw new ApiError('unexpected', 'Nudge did not return credentials.');
      }

      await writeCredentials(credentials);
      this.credentials = credentials;
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'unauthenticated') {
        throw new ApiError(
          'unauthenticated',
          'This phone can no longer reach your subscriptions. Start over only if you mean to.'
        );
      }

      throw error;
    }
  }

  private async send(
    method: string,
    path: string,
    body: Json | undefined,
    token: string | null
  ): Promise<Json> {
    let response: Response;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      response = await fetch(`${API_URL}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(token === null ? {} : { Authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      throw new ApiError('offline', 'Nudge could not be reached.');
    } finally {
      clearTimeout(timer);
    }

    if (response.status === 204) {
      return {};
    }

    const payload = (await response.json().catch(() => ({}))) as Json;

    if (response.status === 401) {
      throw new ApiError('unauthenticated', 'This phone is no longer signed in.');
    }

    if (response.status === 404) {
      throw new ApiError('not_found', String(payload.message ?? 'Not found.'));
    }

    if (response.status === 422) {
      const errors = payload.errors;
      const channelError = errors !== null && typeof errors === 'object' && 'channel' in errors;

      if (channelError) {
        throw new ApiError(
          'channel_unavailable',
          String(payload.message ?? 'That change was refused.')
        );
      }

      const fieldError = this.firstFieldError(errors, [
        'postcode',
        'birth_year',
        'gender',
        'region_code',
      ]);

      throw new ApiError(
        'invalid',
        fieldError !== '' ? fieldError : String(payload.message ?? 'That change was refused.')
      );
    }

    if (!response.ok) {
      throw new ApiError('unexpected', String(payload.message ?? 'Something went wrong.'));
    }

    return payload;
  }

  private firstFieldError(errors: unknown, fields: string[]): string {
    if (errors === null || typeof errors !== 'object') {
      return '';
    }

    for (const field of fields) {
      if (!(field in errors)) {
        continue;
      }

      const messages = (errors as Record<string, unknown>)[field];

      if (Array.isArray(messages) && typeof messages[0] === 'string' && messages[0] !== '') {
        return messages[0];
      }
    }

    return '';
  }

  private changed(): void {
    this.version += 1;
    this.listeners.forEach((listener) => listener());
  }
}
