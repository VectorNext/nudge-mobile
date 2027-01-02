import * as transitions from '@/lib/api/demo/state';
import type { DemoState } from '@/lib/api/demo/state';
import {
  type Answers,
  ApiError,
  type InboxItem,
  type JoinChannel,
  type NudgeApi,
  type NudgeDetail,
  type Organisation,
  type OrganisationCategory,
  type OrganisationSummary,
  type SubscriberProfile,
  type SubscriberProfileUpdate,
  type SubscriberQuestions,
  type SubscriptionGroup,
} from '@/lib/api/types';

/** Whether the made-up server can be reached. */
export type Connection = 'online' | 'offline';

export type DemoApiOptions = {
  /** How long each call waits, in milliseconds, so loading states can be seen. */
  latency: number;
  now: () => Date;
};

/**
 * The prototype's stand-in for the mobile API.
 *
 * It answers from sample data held in memory. It makes no network request,
 * stores nothing on the phone, and has no token, because nothing it holds
 * belongs to a real subscriber. A reload starts it again from nothing.
 *
 * Every call waits `latency` first. While the connection is set to offline,
 * every call then fails the same way, which makes the offline and retry
 * states reproducible.
 */
export class DemoApi implements NudgeApi {
  private state: DemoState = transitions.initialState();
  private profile: SubscriberProfile = {
    postcode: null,
    birth_year: null,
    gender: null,
    region_code: null,
  };
  private connection: Connection = 'online';
  private version = 0;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly options: DemoApiOptions) {}

  /** Calls the listener after anything a screen may be showing has changed. */
  onChange = (listener: () => void): (() => void) => {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  };

  /** A number that goes up with each change. */
  getVersion = (): number => this.version;

  getConnection = (): Connection => this.connection;

  setConnection(connection: Connection): void {
    if (connection !== this.connection) {
      this.connection = connection;
      this.changed();
    }
  }

  /** Forgets every subscription, answer, and received nudge, and goes back online. */
  reset(): void {
    this.state = transitions.initialState();
    this.profile = { postcode: null, birth_year: null, gender: null, region_code: null };
    this.connection = 'online';
    this.changed();
  }

  listOrganisations(filter: {
    search?: string;
    category?: OrganisationCategory | null;
  }): Promise<OrganisationSummary[]> {
    return this.read((state) => transitions.listOrganisations(state, filter));
  }

  getOrganisation(slug: string): Promise<Organisation> {
    return this.read((state) => transitions.getOrganisation(state, slug));
  }

  getJoinChannel(organisationSlug: string, channelId: string): Promise<JoinChannel> {
    return this.read((state) => transitions.getJoinChannel(state, organisationSlug, channelId));
  }

  subscribe(channelId: string, answers: Answers, relays: string[] = []): Promise<void> {
    void relays;
    return this.write((state) =>
      transitions.subscribe(state, channelId, answers, this.options.now())
    );
  }

  listQuestions(): Promise<SubscriberQuestions> {
    return this.read(transitions.listQuestions);
  }

  saveAnswers(answers: Answers): Promise<void> {
    return this.write((state) => transitions.saveAnswers(state, answers));
  }

  unsubscribe(channelId: string): Promise<void> {
    return this.write((state) => transitions.unsubscribe(state, channelId));
  }

  listSubscriptions(): Promise<SubscriptionGroup[]> {
    return this.read(transitions.listSubscriptions);
  }

  setChannelPaused(channelId: string, paused: boolean): Promise<void> {
    return this.write((state) => transitions.setChannelPaused(state, channelId, paused));
  }

  async listInbox(options: { refresh?: boolean } = {}): Promise<InboxItem[]> {
    await this.reach();

    if (options.refresh) {
      // The caller gets the new list back, so nothing else needs to be told.
      this.state = transitions.receiveNext(this.state, this.options.now());
    }

    return transitions.listInbox(this.state);
  }

  getNudge(id: string): Promise<NudgeDetail> {
    return this.read((state) => transitions.getNudge(state, id));
  }

  countAnswers(): Promise<number> {
    return this.read(transitions.countAnswers);
  }

  clearAnswers(): Promise<void> {
    return this.write(transitions.clearAnswers);
  }

  getProfile(): Promise<SubscriberProfile> {
    return this.read(() => ({ ...this.profile }));
  }

  updateProfile(profile: SubscriberProfileUpdate): Promise<SubscriberProfile> {
    return this.writeProfile(profile);
  }

  private async writeProfile(profile: SubscriberProfileUpdate): Promise<SubscriberProfile> {
    await this.reach();

    if (
      profile.postcode !== undefined &&
      profile.postcode !== null &&
      !/^[0-9]{4}$/.test(profile.postcode)
    ) {
      throw new ApiError('invalid', 'The postcode must be four digits.');
    }

    const year = profile.birth_year;
    if (year !== undefined && year !== null && (year < 1900 || year > new Date().getFullYear())) {
      throw new ApiError('invalid', 'The year of birth must be a year.');
    }

    this.profile = { ...this.profile, ...profile };
    this.changed();

    return { ...this.profile };
  }

  private async read<T>(view: (state: DemoState) => T): Promise<T> {
    await this.reach();

    return view(this.state);
  }

  private async write(transition: (state: DemoState) => DemoState): Promise<void> {
    await this.reach();

    this.state = transition(this.state);
    this.changed();
  }

  /** Waits as a request would, then fails if the connection is off. */
  private async reach(): Promise<void> {
    if (this.options.latency > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.options.latency));
    }

    if (this.connection === 'offline') {
      throw new ApiError('offline', 'Nudge could not be reached.');
    }
  }

  private changed(): void {
    this.version += 1;
    this.listeners.forEach((listener) => listener());
  }
}
