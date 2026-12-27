import { useMemo } from 'react';

import { exportTransactions } from '../import/exportTransactions';
import { defaultImportSettings } from '../import/importCandidates';
import type { TransactionQuery } from '../transactions/queryTransactions';
import type { ImportSettings } from '../types';

import { useBudgetSource, useSourceQuery } from './BudgetSourceContext';
import { moneyFormatOf } from './preferences';
import {
  accountsRead,
  categoryGroupsRead,
  payeesRead,
  preferencesRead,
} from './reads';
import { transactionListRead } from './transactions';

/** What cannot be read or is missing has its default. */
function readSettings(text: string | undefined): ImportSettings {
  if (!text) return defaultImportSettings;
  try {
    // Written by `saveImportSettings` and by nothing else.
    const saved = JSON.parse(text) as Partial<ImportSettings>;
    return { ...defaultImportSettings, ...saved };
  } catch {
    return defaultImportSettings;
  }
}

/** What was chosen the last time a file was imported into this account. */
export function useImportSettings(accountId: string) {
  return useSourceQuery<ImportSettings>({
    key: ['import-settings', accountId],
    kinds: preferencesRead.kinds,
    read: async (_, reads) => {
      const preferences = await reads.get(preferencesRead);
      return readSettings(preferences[`import-settings-${accountId}`]);
    },
  });
}

export function useImportExportActions() {
  const { source, reads } = useBudgetSource();
  return useMemo(
    () => ({
      saveImportSettings: (accountId: string, settings: ImportSettings) =>
        source.setPreference(
          `import-settings-${accountId}`,
          JSON.stringify(settings),
        ),
      /** The transactions that fit the query as CSV. */
      exportTransactions: async (query: TransactionQuery = {}) => {
        const { transactions } = await reads.get(transactionListRead(query));
        return exportTransactions(transactions, {
          currency: moneyFormatOf(await reads.get(preferencesRead)).currency,
          accounts: await reads.get(accountsRead),
          payees: await reads.get(payeesRead),
          categoryGroups: await reads.get(categoryGroupsRead),
        });
      },
    }),
    [source, reads],
  );
}
