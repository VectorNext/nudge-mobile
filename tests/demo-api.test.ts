import { DemoApi } from '@/lib/api/demo/demo-api';
import { CHANNELS, NUDGES, QUESTIONS } from '@/lib/api/demo/fixtures';

const NOW = new Date('2026-03-14T02:00:00.000Z');

const newApi = () => new DemoApi({ latency: 0, now: () => NOW });

const ids = (items: { id: string }[]) => items.map((item) => item.id);

describe('the sample API', () => {
  it('shares one state between what is written and what is read', async () => {
    const api = newApi();

    await api.subscribe(CHANNELS.fixtures, {});

    expect(ids(await api.listInbox())).toEqual([NUDGES.matchDay]);
    expect((await api.listSubscriptions())[0].channels[0].id).toBe(CHANNELS.fixtures);
  });

  it('tells its listeners after a change, and not after a read', async () => {
    const api = newApi();
    const listener = jest.fn();
    api.onChange(listener);

    await api.listInbox();
    expect(listener).not.toHaveBeenCalled();

    await api.subscribe(CHANNELS.fixtures, {});
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('stops telling a listener that has left', async () => {
    const api = newApi();
    const listener = jest.fn();
    const leave = api.onChange(listener);

    leave();
    await api.subscribe(CHANNELS.fixtures, {});

    expect(listener).not.toHaveBeenCalled();
  });

  it('delivers waiting nudges only when a refresh is asked for', async () => {
    const api = newApi();
    await api.subscribe(CHANNELS.fixtures, {});

    expect(ids(await api.listInbox())).toEqual([NUDGES.matchDay]);
    expect(ids(await api.listInbox({ refresh: true }))).toEqual([NUDGES.roundEight, NUDGES.matchDay]);
    expect(ids(await api.listInbox())).toEqual([NUDGES.roundEight, NUDGES.matchDay]);
  });

  it('rejects a subscription to a paused channel', async () => {
    const api = newApi();

    await expect(api.subscribe(CHANNELS.canteen, {})).rejects.toMatchObject({
      kind: 'channel_unavailable',
    });
    expect(await api.listSubscriptions()).toEqual([]);
  });
});

describe('with no connection', () => {
  it('fails every read and every write the same way', async () => {
    const api = newApi();
    api.setConnection('offline');

    const offline = { kind: 'offline' };

    await expect(api.listInbox()).rejects.toMatchObject(offline);
    await expect(api.listOrganisations({})).rejects.toMatchObject(offline);
    await expect(api.subscribe(CHANNELS.fixtures, {})).rejects.toMatchObject(offline);
    await expect(api.clearAnswers()).rejects.toMatchObject(offline);
  });

  it('changes nothing while offline, and works again once back online', async () => {
    const api = newApi();
    api.setConnection('offline');
    await api.subscribe(CHANNELS.fixtures, {}).catch(() => undefined);
    await api.listInbox({ refresh: true }).catch(() => undefined);

    api.setConnection('online');

    expect(await api.listSubscriptions()).toEqual([]);
    expect(await api.listInbox()).toEqual([]);

    await api.subscribe(CHANNELS.fixtures, {});

    expect(await api.listSubscriptions()).toHaveLength(1);
  });

  it('tells its listeners when the connection changes, so screens load again', () => {
    const api = newApi();
    const listener = jest.fn();
    api.onChange(listener);

    api.setConnection('offline');
    api.setConnection('offline');

    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('resetting the demo', () => {
  it('forgets subscriptions, answers, and received nudges, and goes back online', async () => {
    const api = newApi();
    await api.subscribe(CHANNELS.fixtures, { [QUESTIONS.teams]: [`${QUESTIONS.teams}-1`] });
    await api.setChannelNotifications(CHANNELS.fixtures, true);
    await api.listInbox({ refresh: true });
    api.setConnection('offline');

    api.reset();

    expect(api.getConnection()).toBe('online');
    expect(await api.listSubscriptions()).toEqual([]);
    expect(await api.listInbox()).toEqual([]);
    expect(await api.countAnswers()).toBe(0);
  });

  it('delivers the same nudges again after a reset', async () => {
    const api = newApi();
    await api.subscribe(CHANNELS.fixtures, {});
    await api.listInbox({ refresh: true });

    api.reset();
    await api.subscribe(CHANNELS.fixtures, {});

    expect(ids(await api.listInbox())).toEqual([NUDGES.matchDay]);
  });
});
