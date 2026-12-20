import { getSession, resetDemo, setAppearance } from '@/lib/session';

describe('the session', () => {
  afterEach(() => {
    setAppearance('light');
  });

  it('starts in light', () => {
    expect(getSession().appearance).toBe('light');
  });

  it('keeps a chosen appearance after the demo is reset', () => {
    setAppearance('dark');

    resetDemo();

    expect(getSession().appearance).toBe('dark');
  });
});
