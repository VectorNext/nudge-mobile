import { DemoApi } from '@/lib/api/demo/demo-api';

/**
 * Where the screens get their data.
 *
 * In the prototype this is sample data in memory. Screens use it through
 * `NudgeApi` in `types.ts` and the hooks in `hooks.ts`, so a client for the
 * real API can take its place here. `onChange`, `setConnection`, and `reset`
 * belong to the prototype alone.
 */
export const api = new DemoApi({ latency: 350, now: () => new Date() });

export * from '@/lib/api/types';
