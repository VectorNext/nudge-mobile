import { formatReceivedAt, formatRelayDisclosure, initialOf } from '@/lib/format';

const NOW = new Date(2026, 2, 14, 12, 0, 0);

const ago = (milliseconds: number) => new Date(NOW.getTime() - milliseconds).toISOString();

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('when a nudge arrived', () => {
  it.each([
    [0, 'Now', 'just now'],
    [59_000, 'Now', 'just now'],
    [MINUTE, '1 min', '1 minute ago'],
    [59 * MINUTE, '59 min', '59 minutes ago'],
    [HOUR, '1 h', '1 hour ago'],
    [23 * HOUR, '23 h', '23 hours ago'],
    [DAY, 'Yesterday', 'yesterday'],
    [2 * DAY - MINUTE, 'Yesterday', 'yesterday'],
    [2 * DAY, '12 Mar', 'on 12 March'],
  ])('%i ms ago is shown as “%s” and spoken as “%s”', (elapsed, shown, spoken) => {
    expect(formatReceivedAt(ago(elapsed), NOW)).toEqual({ shown, spoken });
  });

  it('treats a time ahead of the phone’s clock as now', () => {
    expect(formatReceivedAt(ago(-5 * MINUTE), NOW).shown).toBe('Now');
  });
});

describe('what a channel relays', () => {
  const association = { channel: 'Association notices', organisation: 'Harbour District FA' };
  const council = { channel: 'Road works', organisation: 'Tallow Creek Council' };
  const parish = { channel: 'Parish news', organisation: 'St Brigid’s Parish' };

  it('says nothing for a channel that relays nothing', () => {
    expect(formatRelayDisclosure([])).toBeNull();
  });

  it('names one source as the portal does', () => {
    expect(formatRelayDisclosure([association])).toBe(
      'Also includes updates from Association notices · Harbour District FA'
    );
  });

  it('names every source when there are several', () => {
    expect(formatRelayDisclosure([association, council, parish])).toBe(
      'Also includes updates from Association notices · Harbour District FA, Road works · Tallow Creek Council and Parish news · St Brigid’s Parish'
    );
  });
});

describe('an organisation’s initial', () => {
  it('is the first letter, in capitals, past any space', () => {
    expect(initialOf('  tallow Creek Council')).toBe('T');
  });
});
