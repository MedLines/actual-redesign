import { useMemo } from 'react';

import type { OptionGroups } from './pickerTypes';

import { useBudgetMonth, useCategoryGroups, useDates } from '@/data';
import { useFormat } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';

type CategoryOptionsSettings = {
  /** Shows what is left in this month behind each name. */
  month?: string;
  /** Offers hidden categories too. */
  includesHidden?: boolean;
};

function useBalances(month: string | undefined): ReadonlyMap<string, number> {
  const { today } = useDates();
  const { data } = useBudgetMonth(month ?? today.slice(0, 7));
  return useMemo(() => {
    const balances = new Map<string, number>();
    if (month === undefined) return balances;
    for (const group of data?.categoryGroups ?? []) {
      if (group.is_income) continue;
      for (const { id, balance } of group.categories) balances.set(id, balance);
    }
    return balances;
  }, [data, month]);
}

export function useCategoryOptions({
  month,
  includesHidden = false,
}: CategoryOptionsSettings = {}): OptionGroups {
  const { data: groups } = useCategoryGroups();
  const pictureOf = useCategoryPicture();
  const balances = useBalances(month);
  const { formatAmount } = useFormat();
  return (groups ?? [])
    .filter(group => includesHidden || !group.hidden)
    .map(group => ({
      label: group.name,
      options: group.categories
        .filter(category => includesHidden || !category.hidden)
        .map(({ id, name }) => {
          const balance = balances.get(id);
          return {
            id,
            label: name,
            picture: pictureOf(id),
            detail: balance === undefined ? undefined : formatAmount(balance),
          };
        }),
    }))
    .filter(group => group.options.length > 0);
}
