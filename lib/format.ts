import type { RelaySource } from '@/lib/api/types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const plural = (count: number, unit: string): string => `${count} ${unit}${count === 1 ? '' : 's'}`;

/**
 * How long ago a nudge arrived, as it is shown and as a screen reader should
 * say it. A stored time is UTC. The date is given in the phone's own zone.
 */
export function formatReceivedAt(receivedAt: string, now: Date): { shown: string; spoken: string } {
  const received = new Date(receivedAt);
  const elapsed = Math.max(0, now.getTime() - received.getTime());

  if (elapsed < MINUTE) {
    return { shown: 'Now', spoken: 'just now' };
  }

  if (elapsed < HOUR) {
    const minutes = Math.floor(elapsed / MINUTE);

    return { shown: `${minutes} min`, spoken: `${plural(minutes, 'minute')} ago` };
  }

  if (elapsed < DAY) {
    const hours = Math.floor(elapsed / HOUR);

    return { shown: `${hours} h`, spoken: `${plural(hours, 'hour')} ago` };
  }

  if (elapsed < 2 * DAY) {
    return { shown: 'Yesterday', spoken: 'yesterday' };
  }

  const month = MONTHS[received.getMonth()];

  return {
    shown: `${received.getDate()} ${month.slice(0, 3)}`,
    spoken: `on ${received.getDate()} ${month}`,
  };
}

/** "Fixtures · Harbour City Rovers FC", as the portal writes a channel of another organisation. */
export const formatRelaySource = (source: RelaySource): string =>
  `${source.channel} · ${source.organisation}`;

/**
 * The sentence that tells a person a channel also carries another
 * organisation's nudges, in the words of the portal's public page.
 */
export function formatRelayDisclosure(sources: RelaySource[]): string | null {
  if (sources.length === 0) {
    return null;
  }

  const names = sources.map(formatRelaySource);
  const list =
    names.length === 1
      ? names[0]
      : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

  return `Also includes updates from ${list}`;
}

/** The first letter of a name, for an organisation with no logo. */
export const initialOf = (name: string): string => name.trim().charAt(0).toUpperCase();
