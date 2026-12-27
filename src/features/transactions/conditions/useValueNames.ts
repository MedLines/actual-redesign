import { useMemo } from 'react';

import {
  type RuleConditionField,
  useAccountGroups,
  useAccounts,
  useCategoryGroups,
  useFilters,
  usePayees,
} from '@/data';

type Named = { id: string; name: string };

const namesById = (items: readonly Named[] = []) =>
  new Map(items.map(({ id, name }) => [id, name]));

/** The name behind an id in a condition, when the field holds ids. */
export function useValueNames(): (
  field: RuleConditionField,
  id: string,
) => string | undefined {
  const { data: accounts } = useAccounts();
  const { data: accountGroups } = useAccountGroups();
  const { data: payees } = usePayees();
  const { data: categoryGroups } = useCategoryGroups();
  const { data: filters } = useFilters();

  return useMemo(() => {
    const names: Partial<Record<RuleConditionField, Map<string, string>>> = {
      account: namesById(accounts),
      account_group: namesById(accountGroups),
      payee: namesById(payees),
      category: namesById(categoryGroups?.flatMap(group => group.categories)),
      category_group: namesById(categoryGroups),
      saved: namesById(filters),
    };
    return (field, id) => names[field]?.get(id);
  }, [accounts, accountGroups, payees, categoryGroups, filters]);
}
