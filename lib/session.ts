import { useSyncExternalStore } from 'react';

import { api } from '@/lib/api';
import type { JoinTarget } from '@/lib/join-link';
import type { Appearance } from '@/lib/theme/tokens';

export type { Appearance };

/**
 * What the app remembers about this run: whether the welcome screen has been
 * passed, whether a new registration still needs the optional profile step,
 * a channel link waiting until that step is done, and appearance. Tokens live
 * in secure storage, not here.
 */
export type Session = {
  started: boolean;
  needsProfile: boolean;
  pendingJoin: JoinTarget | null;
  appearance: Appearance;
  notifications: boolean;
};

const initial: Session = {
  started: false,
  needsProfile: false,
  pendingJoin: null,
  appearance: 'light',
  notifications: false,
};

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

export const getSession = (): Session => session;

export function useSession(): Session {
  return useSyncExternalStore(onChange, getSession);
}

export async function restoreSession(): Promise<void> {
  const restored = await api.restore();

  if (restored && !session.started) {
    update({ started: true, needsProfile: false });
  }
}

export function rememberJoin(target: JoinTarget | null): void {
  update({ pendingJoin: target });
}

export async function start(): Promise<void> {
  const restored = await api.restore();

  if (!restored) {
    await api.ensureRegistered();
    update({ started: true, needsProfile: true });

    return;
  }

  update({ started: true, needsProfile: false });
}

/** Leaves the first-run profile step, whether the profile was saved or skipped. */
export function finishProfile(): JoinTarget | null {
  const pendingJoin = session.pendingJoin;

  update({ needsProfile: false, pendingJoin: null });

  return pendingJoin;
}

export function setAppearance(appearance: Appearance): void {
  update({ appearance });
}

export function setNotifications(notifications: boolean): void {
  update({ notifications });
}

/**
 * Starts over after the server has deleted this subscriber, or after the
 * person confirmed they want a new identity. Appearance is kept.
 */
export async function startOver(): Promise<void> {
  if (api.deleteSubscriber) {
    await api.deleteSubscriber();
  }

  update({ started: false, needsProfile: false, pendingJoin: null, notifications: false });
}
