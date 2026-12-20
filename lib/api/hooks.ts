import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { api } from '@/lib/api';
import type { Connection } from '@/lib/api/demo/demo-api';
import { ApiError, type NudgeApi } from '@/lib/api/types';

export type Resource<T> = {
  /** The last answer. It stays while a newer one loads, and goes when a load fails. */
  data: T | undefined;
  /** Why the last load failed. With `data` set, it was a refresh that failed. */
  error: ApiError | undefined;
  loading: boolean;
  /** True while a pull to refresh is under way. */
  refreshing: boolean;
  /** Loads again, for a Try again button. */
  reload: () => void;
  /** Loads again and asks for anything new. */
  refresh: () => void;
};

type ResourceState<T> = {
  data: T | undefined;
  error: ApiError | undefined;
  /** What the last finished load was for. It is loading while this is not the current thing. */
  loadedFor: string | null;
  /** A load a person asked for, under way. */
  asked: 'reload' | 'refresh' | null;
};

const asApiError = (error: unknown): ApiError =>
  error instanceof ApiError ? error : new ApiError('unexpected', 'Something went wrong.');

/**
 * Loads something from the API and keeps it current.
 *
 * It loads again when `key` changes, and when anything changes through the
 * API, such as a subscription made on another tab. An answer that arrives
 * after a newer request was made is dropped.
 *
 * @param key Names what is loaded, with its arguments, such as `organisation:harbour-city-rovers`.
 */
export function useResource<T>(
  key: string,
  load: (api: NudgeApi, refresh: boolean) => Promise<T>
): Resource<T> {
  const version = useSyncExternalStore(api.onChange, api.getVersion);
  const current = `${key}@${version}`;
  const [state, setState] = useState<ResourceState<T>>({
    data: undefined,
    error: undefined,
    loadedFor: null,
    asked: null,
  });
  const latestRequest = useRef(0);
  const latestLoad = useRef(load);

  useEffect(() => {
    latestLoad.current = load;
  });

  const run = useCallback((loadingFor: string, refresh: boolean) => {
    const request = ++latestRequest.current;

    latestLoad.current(api, refresh).then(
      (data) => {
        if (request === latestRequest.current) {
          setState({ data, error: undefined, loadedFor: loadingFor, asked: null });
        }
      },
      (error: unknown) => {
        if (request === latestRequest.current) {
          setState((before) => ({
            data: refresh ? before.data : undefined,
            error: asApiError(error),
            loadedFor: loadingFor,
            asked: null,
          }));
        }
      }
    );
  }, []);

  useEffect(() => {
    run(current, false);
  }, [run, current]);

  const reload = useCallback(() => {
    setState((before) => ({ ...before, asked: 'reload' }));
    run(current, false);
  }, [run, current]);

  const refresh = useCallback(() => {
    setState((before) => ({ ...before, asked: 'refresh' }));
    run(current, true);
  }, [run, current]);

  return {
    data: state.data,
    error: state.error,
    loading: state.loadedFor !== current || state.asked !== null,
    refreshing: state.asked === 'refresh',
    reload,
    refresh,
  };
}

/** Whether the prototype is pretending to be offline. */
export function useConnection(): Connection {
  return useSyncExternalStore(api.onChange, api.getConnection);
}
