import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';

import type { SearchEntry } from './searchTypes';
import { useEntryAmount } from './useEntryAmount';

import {
  useAccountBalances,
  useAccounts,
  useBudgetMonth,
  useDates,
} from '@/data';
import { useCategoryPicture } from '@/features/shared';
import { monthOf } from '@/lib/months';
import { paths } from '@/navigation';

/** Categories with what is left in them, income with what came in, and accounts. */
export function useBudgetEntries() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { today } = useDates();
  const { data: month } = useBudgetMonth(monthOf(today));
  const { data: accounts = [] } = useAccounts();
  const { data: balances } = useAccountBalances();
  const pictureOf = useCategoryPicture();
  const amount = useEntryAmount();

  const entryOf = (
    { id, name }: { id: string; name: string },
    sum: number,
  ): SearchEntry => ({
    id: `category-${id}`,
    label: name,
    detail: amount(sum),
    ...pictureOf(id),
    open: () => void navigate(`${paths.budget()}?category=${id}`),
  });
  const accountEntries = accounts.map(({ id, name, closed }): SearchEntry => ({
    id: `account-${id}`,
    label: name,
    detail: closed ? t('Closed') : amount(balances?.get(id)?.balance ?? 0),
    icon: 'bank-columns',
    open: () => void navigate(paths.account(id)),
  }));
  const groups = month?.categoryGroups ?? [];
  return {
    categories: groups.flatMap(group =>
      group.is_income
        ? []
        : group.categories.map(category => entryOf(category, category.balance)),
    ),
    income: groups.flatMap(group =>
      group.is_income
        ? group.categories.map(category => entryOf(category, category.received))
        : [],
    ),
    accounts: accountEntries,
  };
}
