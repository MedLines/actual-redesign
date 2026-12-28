import type { SyncedPreferences } from '../../types';

import type { Writes } from './writes';

/** What Actual takes a preference for when there is none, and not when it is empty. */
export const usualPreferences: SyncedPreferences = {
  'learn-categories': 'true',
  upcomingScheduledTransactionLength: '7',
};

export const preferenceWrites = {
  setPreference: {
    run: async ({ send, before, startsSetting }, id, value) => {
      const save = (text: string | null) =>
        send('preferences/save', { id, value: text } as never);
      if (before.preferences[id] === undefined) {
        // Actual cannot undo the first value of one, so the second is ours.
        startsSetting();
        await save(usualPreferences[id] ?? null);
      }
      await save(value ?? null);
    },
  },
} satisfies Writes;
