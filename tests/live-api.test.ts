import { LiveApi } from '@/lib/api/live-api';
import { ApiError } from '@/lib/api/types';

const mockMemory = new Map<string, string>();
let mockStorageFailure: Error | null = null;

jest.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => {
    if (mockStorageFailure !== null) {
      throw mockStorageFailure;
    }

    return mockMemory.get(key) ?? null;
  },
  setItemAsync: async (key: string, value: string) => {
    mockMemory.set(key, value);
  },
  deleteItemAsync: async (key: string) => {
    mockMemory.delete(key);
  },
}));

const credentials = {
  token_type: 'Bearer',
  access_token: 'access-1',
  access_token_expires_at: '2026-01-01T01:00:00Z',
  renewal_token: 'renew-1',
  renewal_token_expires_at: '2027-01-01T00:00:00Z',
};

function jsonResponse(status: number, body: unknown): Response {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  } as Response;
}

describe('the live API', () => {
  beforeEach(() => {
    mockMemory.clear();
    mockStorageFailure = null;
    jest.restoreAllMocks();
  });

  it('registers only when no credentials are stored', async () => {
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse(201, { data: { credentials } }));
    const api = new LiveApi();

    await api.ensureRegistered();
    await api.ensureRegistered();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toContain('/subscriber/register');
  });

  it('does not register when stored credentials cannot be read', async () => {
    mockStorageFailure = new Error('keychain unavailable');
    const fetchMock = jest.spyOn(globalThis, 'fetch');
    const api = new LiveApi();

    await expect(api.ensureRegistered()).rejects.toThrow('keychain unavailable');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('renews once after a 401 and retries the request', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const renewed = { ...credentials, access_token: 'access-2', renewal_token: 'renew-2' };
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Unauthenticated.' }))
      .mockResolvedValueOnce(jsonResponse(200, { data: { credentials: renewed } }))
      .mockResolvedValueOnce(jsonResponse(200, { data: [] }));
    const api = new LiveApi();

    await expect(api.listOrganisations({})).resolves.toEqual([]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[1][0])).toContain('/me/token/renew');
  });

  it('renews once when two requests get 401 together', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const renewed = { ...credentials, access_token: 'access-2', renewal_token: 'renew-2' };
    let renewals = 0;
    jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        const authorization = String(
          (init?.headers as Record<string, string> | undefined)?.Authorization ?? ''
        );

        if (url.includes('/me/token/renew')) {
          renewals += 1;
          return jsonResponse(200, { data: { credentials: renewed } });
        }

        if (authorization.includes('access-1')) {
          return jsonResponse(401, { message: 'Unauthenticated.' });
        }

        return jsonResponse(200, { data: [] });
      });
    const api = new LiveApi();

    await Promise.all([api.listOrganisations({}), api.listSubscriptions()]);

    expect(renewals).toBe(1);
  });

  it('does not register again when renewal itself returns 401', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Unauthenticated.' }))
      .mockResolvedValueOnce(jsonResponse(401, { message: 'Unauthenticated.' }));
    const api = new LiveApi();

    await expect(api.listOrganisations({})).rejects.toMatchObject({ kind: 'unauthenticated' });
    expect(mockMemory.get('nudge.credentials')).toContain('access-1');
    expect(
      fetchMock.mock.calls.some((call: unknown[]) =>
        String(call[0]).includes('/subscriber/register')
      )
    ).toBe(false);
  });

  it('does not replace identity when the server cannot be reached', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
    const api = new LiveApi();

    await expect(api.listOrganisations({})).rejects.toBeInstanceOf(ApiError);
    expect(mockMemory.get('nudge.credentials')).toContain('renew-1');
  });

  it('does not replace identity after a 429 or a server error', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(429, { message: 'Too many requests.' }))
      .mockResolvedValueOnce(jsonResponse(500, { message: 'Server error.' }));
    const api = new LiveApi();

    await expect(api.listOrganisations({})).rejects.toMatchObject({ kind: 'unexpected' });
    await expect(api.listOrganisations({})).rejects.toMatchObject({ kind: 'unexpected' });
    expect(mockMemory.get('nudge.credentials')).toContain('access-1');
    expect(
      fetchMock.mock.calls.some((call: unknown[]) =>
        String(call[0]).includes('/subscriber/register')
      )
    ).toBe(false);
  });

  it('clears credentials only after deletion succeeds', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(204, {}));
    const api = new LiveApi();

    await api.deleteSubscriber();

    expect(mockMemory.has('nudge.credentials')).toBe(false);
  });

  it('keeps credentials when deletion cannot reach the server', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
    const api = new LiveApi();

    await expect(api.deleteSubscriber()).rejects.toMatchObject({ kind: 'offline' });
    expect(mockMemory.get('nudge.credentials')).toContain('access-1');
  });

  it('reads the questions a channel asks', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(200, {
        data: {
          organisation: { slug: 'harbour', name: 'Harbour', logo: null },
          channel: {
            id: 'channel-1',
            name: 'Fixtures',
            description: null,
            icon: 'calendar',
            subscribed: false,
            relay_sources: [],
          },
          asks_questions: true,
          questions: [
            {
              id: 'question-1',
              text: 'Which teams do you follow?',
              type: 'checkbox',
              multiple: true,
              options: [
                { id: 'option-1', label: 'Seniors', kind: 'choice' },
                { id: 'option-2', label: 'Under 14s', kind: 'choice' },
                { id: 'option-3', label: 'Prefer not to say', kind: 'prefer_not_to_say' },
              ],
            },
          ],
        },
      })
    );
    const api = new LiveApi();

    await expect(api.getJoinChannel('harbour', 'channel-1')).resolves.toMatchObject({
      asksQuestions: true,
      questions: [
        {
          id: 'question-1',
          text: 'Which teams do you follow?',
          type: 'checkbox',
          multiple: true,
          options: [
            { id: 'option-1', label: 'Seniors', kind: 'choice' },
            { id: 'option-2', label: 'Under 14s', kind: 'choice' },
            { id: 'option-3', label: 'Prefer not to say', kind: 'prefer_not_to_say' },
          ],
        },
      ],
    });
  });

  it('reads the questions this subscriber is asked', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(200, {
        data: {
          unanswered_count: 1,
          questions: [
            {
              id: 'question-1',
              text: 'Which teams do you follow?',
              type: 'checkbox',
              multiple: true,
              organisation: {
                slug: 'harbour',
                name: 'Harbour',
                logo: null,
                category: 'sports_and_recreation',
              },
              channels: ['Fixtures'],
              options: [
                { id: 'option-1', label: 'Seniors', kind: 'choice' },
                { id: 'option-3', label: 'Prefer not to say', kind: 'prefer_not_to_say' },
              ],
              answer: [],
            },
          ],
        },
      })
    );
    const api = new LiveApi();

    await expect(api.listQuestions()).resolves.toEqual({
      unansweredCount: 1,
      questions: [
        {
          id: 'question-1',
          text: 'Which teams do you follow?',
          type: 'checkbox',
          multiple: true,
          organisation: {
            slug: 'harbour',
            name: 'Harbour',
            logo: null,
            category: 'sports_and_recreation',
          },
          channels: ['Fixtures'],
          options: [
            { id: 'option-1', label: 'Seniors', kind: 'choice' },
            { id: 'option-3', label: 'Prefer not to say', kind: 'prefer_not_to_say' },
          ],
          answer: [],
        },
      ],
    });
  });

  it('sends chosen answers', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse(200, { data: { updated: true } }));
    const api = new LiveApi();

    await api.saveAnswers({ 'question-1': ['option-1'] });

    expect(String(fetchMock.mock.calls[0][0])).toContain('/me/answers');
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      answers: { 'question-1': ['option-1'] },
    });
  });

  it('subscribes without sending earlier nudges and reads only this inbox', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(201, { data: { subscribed: true } }))
      .mockResolvedValueOnce(
        jsonResponse(200, {
          data: [
            {
              id: '01INBOX',
              title: 'Notice',
              preview: 'Hello',
              types: ['announcement'],
              received_at: '2026-01-01T00:00:00Z',
              organisation: { slug: 'harbour', name: 'Harbour', logo: null },
              shared_via: null,
            },
          ],
          next_cursor: null,
        })
      );
    const api = new LiveApi();

    await api.subscribe('channel-1', {}, ['relay-1']);
    const inbox = await api.listInbox();

    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ relays: ['relay-1'] });
    expect(inbox).toHaveLength(1);
    expect(inbox[0].title).toBe('Notice');
  });

  it('reads and saves only this subscriber profile', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const empty = { postcode: null, birth_year: null, gender: null, region_code: null };
    const saved = { postcode: '0800', birth_year: 1990, gender: 'woman', region_code: 'AU-NT' };
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(200, { data: empty }))
      .mockResolvedValueOnce(jsonResponse(200, { data: saved }));
    const api = new LiveApi();

    await expect(api.getProfile()).resolves.toEqual(empty);
    await expect(api.updateProfile({ postcode: '0800', birth_year: 1990 })).resolves.toEqual(saved);
    expect(String(fetchMock.mock.calls[0][0])).toContain('/me/profile');
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      postcode: '0800',
      birth_year: 1990,
    });
  });

  it('keeps a refused profile field as a field error', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(422, {
        message: 'The year of birth must be a year.',
        errors: { birth_year: ['The year of birth must be a year.'] },
      })
    );
    const api = new LiveApi();

    await expect(api.updateProfile({ birth_year: 1800 })).rejects.toMatchObject({
      kind: 'invalid',
      message: 'The year of birth must be a year.',
    });
  });

  it('does not write tokens to the console', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const log = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    const info = jest.spyOn(console, 'info').mockImplementation(() => undefined);
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(200, { data: [] }));
    const api = new LiveApi();

    await api.listOrganisations({});

    const written = [...log.mock.calls, ...info.mock.calls, ...warn.mock.calls]
      .flat()
      .map(String)
      .join(' ');

    expect(written).not.toContain('access-1');
    expect(written).not.toContain('renew-1');
  });

  it('reads whether nudges are paused on each subscription', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(200, {
        data: [
          {
            organisation: { slug: 'parish', name: 'Parish', logo: null },
            channels: [
              {
                id: 'channel-1',
                name: 'Parish News',
                icon: 'megaphone',
                paused: true,
                relay_sources: [],
              },
            ],
          },
        ],
      })
    );
    const api = new LiveApi();

    await expect(api.listSubscriptions()).resolves.toEqual([
      {
        organisation: { slug: 'parish', name: 'Parish', logo: null },
        channels: [
          {
            id: 'channel-1',
            name: 'Parish News',
            icon: 'megaphone',
            paused: true,
            relaySources: [],
          },
        ],
      },
    ]);
  });

  it('pauses nudges on a followed channel', async () => {
    mockMemory.set('nudge.credentials', JSON.stringify(credentials));
    const fetchMock = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(jsonResponse(200, { data: { paused: true } }));
    const api = new LiveApi();
    const listener = jest.fn();
    api.onChange(listener);

    await api.setChannelPaused('channel-1', true);

    expect(String(fetchMock.mock.calls[0][0])).toContain('/me/channels/channel-1/subscription');
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      method: 'PUT',
      body: JSON.stringify({ paused: true }),
    });
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
