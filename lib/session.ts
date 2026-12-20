import { colorScheme } from 'nativewind';
import { useSyncExternalStore } from 'react';

import { api } from '@/lib/api';

export type Appearance = 'system' | 'light' | 'dark';

/**
 * What the prototype remembers about this run of the app, outside the sample
 * data: whether the welcome screen has been passed, and two preferences.
 *
 * It is held in memory. Nothing is written to the phone, so a reload starts
 * again at the welcome screen. A real build would keep the appearance on the
 * phone, and would keep the subscriber's tokens in the keychain.
 */
export type Session = {
  /** Whether the person has passed the welcome screen. */
  started: boolean;
  appearance: Appearance;
  /**
   * The sample switch for notifications. It asks the phone for no permission
   * and registers for nothing.
   */
  notifications: boolean;
};

const initial: Session = { started: false, appearance: 'system', notifications: false };

let session: Session = initial;

const listeners = new Set<() => void>();

function update(change: Partial<Session>): void {
  session = { ...session, ...change };
  listeners.forEach((listener) => listener());
}

function onChange(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

const getSession = (): Session => session;

export function useSession(): Session {
  return useSyncExternalStore(onChange, getSession);
}

export function start(): void {
  update({ started: true });
}

export function setAppearance(appearance: Appearance): void {
  colorScheme.set(appearance);
  update({ appearance });
}

export function setNotifications(notifications: boolean): void {
  update({ notifications });
}

/**
 * Starts the demo again: no subscriptions, no answers, an empty inbox, and
 * the welcome screen. The appearance is kept. Nothing is deleted anywhere
 * else, because nothing was sent anywhere.
 */
export function resetDemo(): void {
  api.reset();
  update({ started: false, notifications: false });
}
