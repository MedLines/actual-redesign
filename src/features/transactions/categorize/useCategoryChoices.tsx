import { useTranslation } from 'react-i18next';

import { useBudgetMonth, useCategoryGroups, useDates } from '@/data';
import { CategoryIcon, type PickGridItem } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';
import { monthOf } from '@/lib/months';

/** The categories as buttons, with what is left in them. Income comes first for money that came in. */
export function useCategoryChoices(isIncome: boolean): PickGridItem[] {
  const { t } = useTranslation();
  const { today } = useDates();
  const pictureOf = useCategoryPicture();
  const { data: groups } = useCategoryGroups();
  const { data: budget } = useBudgetMonth(monthOf(today));
  const balances = new Map<string, number>();
  for (const group of budget?.categoryGroups ?? []) {
    if (group.is_income) continue;
    for (const { id, balance } of group.categories) balances.set(id, balance);
  }
  const rank = (isIncomeGroup: boolean) => (isIncomeGroup === isIncome ? 0 : 1);
  return (groups ?? [])
    .filter(({ hidden }) => !hidden)
    .toSorted((a, b) => rank(a.is_income) - rank(b.is_income))
    .flatMap(({ categories }) => categories)
    .filter(({ hidden }) => !hidden)
    .map(({ id, name }) => ({
      id,
      name: name || t('No name'),
      picture: <CategoryIcon {...pictureOf(id)} size={28} />,
      amount: balances.get(id),
    }));
}
