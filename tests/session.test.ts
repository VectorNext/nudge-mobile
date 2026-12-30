import { api } from '@/lib/api';
import {
  finishProfile,
  getSession,
  rememberJoin,
  restoreSession,
  setAppearance,
  start,
  startOver,
} from '@/lib/session';

jest.mock('@/lib/api', () => ({
  api: {
    restore: jest.fn(),
    ensureRegistered: jest.fn(),
    deleteSubscriber: jest.fn(),
  },
}));

const mocked = api as unknown as {
  restore: jest.Mock;
  ensureRegistered: jest.Mock;
  deleteSubscriber: jest.Mock;
};

describe('the session', () => {
  beforeEach(async () => {
    mocked.restore.mockReset();
    mocked.ensureRegistered.mockReset();
    mocked.deleteSubscriber.mockReset();
    mocked.restore.mockResolvedValue(false);
    mocked.ensureRegistered.mockResolvedValue(undefined);
    mocked.deleteSubscriber.mockResolvedValue(undefined);
    await startOver();
    setAppearance('light');
  });

  it('starts in light', () => {
    expect(getSession().appearance).toBe('light');
  });

  it('keeps a chosen appearance after starting over', async () => {
    setAppearance('dark');

    await startOver();

    expect(getSession().appearance).toBe('dark');
    expect(getSession().started).toBe(false);
    expect(getSession().needsProfile).toBe(false);
  });

  it('asks for a profile only after a new registration', async () => {
    mocked.restore.mockResolvedValue(false);

    await start();

    expect(mocked.ensureRegistered).toHaveBeenCalledTimes(1);
    expect(getSession().started).toBe(true);
    expect(getSession().needsProfile).toBe(true);
  });

  it('does not ask for a profile when credentials are restored', async () => {
    mocked.restore.mockResolvedValue(true);

    await restoreSession();

    expect(mocked.ensureRegistered).not.toHaveBeenCalled();
    expect(getSession().started).toBe(true);
    expect(getSession().needsProfile).toBe(false);
  });

  it('does not ask for a profile when start restores credentials', async () => {
    mocked.restore.mockResolvedValue(true);

    await start();

    expect(mocked.ensureRegistered).not.toHaveBeenCalled();
    expect(getSession().started).toBe(true);
    expect(getSession().needsProfile).toBe(false);
  });

  it('asks for a profile again after starting over', async () => {
    await start();
    expect(getSession().needsProfile).toBe(true);

    await startOver();
    mocked.restore.mockResolvedValue(false);

    await start();

    expect(getSession().started).toBe(true);
    expect(getSession().needsProfile).toBe(true);
  });

  it('keeps a join link until the profile step is finished', async () => {
    rememberJoin({ organisation: 'harbour-city', channel: '01HZXK3E8QZ5Y6W7V8T9R0ABCD' });

    await start();

    expect(getSession().pendingJoin).toEqual({
      organisation: 'harbour-city',
      channel: '01HZXK3E8QZ5Y6W7V8T9R0ABCD',
    });
    expect(finishProfile()).toEqual({
      organisation: 'harbour-city',
      channel: '01HZXK3E8QZ5Y6W7V8T9R0ABCD',
    });
    expect(getSession().needsProfile).toBe(false);
    expect(getSession().pendingJoin).toBeNull();
  });
});
