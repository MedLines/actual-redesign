import { useDeferredValue } from 'react';
import { useTranslation } from 'react-i18next';

import { hasWords } from './hasWords';
import type { SearchEntry, SearchGroup } from './searchTypes';
import { useBudgetEntries } from './useBudgetEntries';
import { useDoEntries } from './useDoEntries';
import { useNameEntries } from './useNameEntries';
import { usePlaceEntries } from './usePlaceEntries';
import { useTransactionEntries } from './useTransactionEntries';

/** What fits the search, the best kind first. Without one: where to start. */
export function useSearchGroups(query: string): SearchGroup[] {
  const { t } = useTranslation();
  const search = useDeferredValue(query.trim());
  const actions = useDoEntries();
  const places = usePlaceEntries();
  const budget = useBudgetEntries();
  const names = useNameEntries();
  const transactions = useTransactionEntries(search);

  if (!search) {
    return [
      { label: t('Do'), items: actions.filter(({ isCommon }) => isCommon) },
      { label: t('Go to'), items: places.pages },
    ];
  }
  const found = (entries: readonly SearchEntry[], most: number) =>
    entries.filter(({ label }) => hasWords(label, search)).slice(0, most);
  return [
    {
      label: t('Go to'),
      items: found([...places.pages, ...places.lists, ...places.saved], 5),
    },
    { label: t('Categories'), items: found(budget.categories, 5) },
    { label: t('Income'), items: found(budget.income, 4) },
    { label: t('Accounts'), items: found(budget.accounts, 5) },
    { label: t('Payees'), items: found(names.payees, 5) },
    { label: t('Tags'), items: found(names.tags, 4) },
    { label: t('Transactions'), items: transactions },
    { label: t('Do'), items: found(actions, 4) },
  ].filter(({ items }) => items.length > 0);
}
