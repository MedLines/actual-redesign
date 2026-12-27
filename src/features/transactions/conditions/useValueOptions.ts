import type { OptionGroups } from '../pickers/pickerTypes';
import { useAccountOptions } from '../pickers/useAccountOptions';
import { useCategoryOptions } from '../pickers/useCategoryOptions';
import { usePayeeOptions } from '../pickers/usePayeeOptions';

import {
  type RuleConditionField,
  useAccountGroups,
  useCategoryGroups,
  useFilters,
} from '@/data';

type Named = { id: string; name: string };

const plainList = (items: readonly Named[] = []): OptionGroups => [
  { label: '', options: items.map(({ id, name }) => ({ id, label: name })) },
];

/** What can be picked as the value of a field that holds ids. */
export function useValueOptions(field: RuleConditionField): OptionGroups {
  const payees = usePayeeOptions();
  const accounts = useAccountOptions({ includesClosed: true });
  const categories = useCategoryOptions({ includesHidden: true });
  const { data: accountGroups } = useAccountGroups();
  const { data: categoryGroups } = useCategoryGroups();
  const { data: filters } = useFilters();

  switch (field) {
    case 'payee':
      return payees;
    case 'account':
      return accounts;
    case 'category':
      return categories;
    case 'account_group':
      return plainList(accountGroups);
    case 'category_group':
      return plainList(categoryGroups);
    case 'saved':
      return plainList(filters);
    default:
      return [];
  }
}
