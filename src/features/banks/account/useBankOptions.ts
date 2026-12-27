import { useState } from 'react';

import {
  type SyncedPreferences,
  useBatch,
  usePending,
  usePreferenceActions,
  usePreferences,
} from '@/data';

export type BankOption =
  | 'pending'
  | 'notes'
  | 'deleted'
  | 'dates'
  | 'transactions';

type BankOptions = Record<BankOption, boolean>;

const keyOf = (option: BankOption, accountId: string) => {
  switch (option) {
    case 'pending':
      return `sync-import-pending-${accountId}` as const;
    case 'notes':
      return `sync-import-notes-${accountId}` as const;
    case 'deleted':
      return `sync-reimport-deleted-${accountId}` as const;
    case 'dates':
      return `sync-update-dates-${accountId}` as const;
    case 'transactions':
      return `sync-import-transactions-${accountId}` as const;
  }
};

/** Without a choice everything comes in, and the dates here stay. */
const readOption = (
  preferences: SyncedPreferences,
  option: BankOption,
  accountId: string,
) => {
  const saved = preferences[keyOf(option, accountId)];
  return option === 'dates' ? saved === 'true' : saved !== 'false';
};

/** What a sync does with one account, while it is changed. */
export function useBankOptions(accountId: string) {
  const { data: preferences = {} } = usePreferences();
  const { setPreference } = usePreferenceActions();
  const { batchBudgetUpdates } = useBatch();
  const [changes, setChanges] = useState<Partial<BankOptions>>({});
  const save = usePending(() =>
    batchBudgetUpdates(async () => {
      for (const option of Object.keys(changes) as BankOption[]) {
        await setPreference(
          keyOf(option, accountId),
          changes[option] ? 'true' : 'false',
        );
      }
    }),
  );
  return {
    isOn: (option: BankOption) =>
      changes[option] ?? readOption(preferences, option, accountId),
    set: (option: BankOption, isOn: boolean) =>
      setChanges({ ...changes, [option]: isOn }),
    save: save.run,
    isPending: save.isPending,
  };
}
