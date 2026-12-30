import { LiveApi } from '@/lib/api/live-api';

/**
 * Where the screens get their data.
 *
 * The connected journey talks to `/api/v1`. Screens use it through `NudgeApi`
 * in `types.ts` and the hooks in `hooks.ts`.
 */
export const api = new LiveApi();

export * from '@/lib/api/types';
