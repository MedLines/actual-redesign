import { useTranslation } from 'react-i18next';

import { expenseGroups } from '../shared/budgetMonth';

import type { SpendingViewProps } from './SpendingViewProps';

import type { ExpenseCategoryMonth } from '@/data';
import type { BarListItem } from '@/design-system';
import { useCategoryPicture } from '@/features/shared';
import { sum } from '@/lib/money';

function amountsOf(categories: readonly ExpenseCategoryMonth[]) {
  return {
    value: 0 - sum(categories.map(({ spent }) => spent)),
    of: sum(categories.map(({ budgeted }) => budgeted)) || undefined,
  };
}

/**
 * Everything, then a row for each group. With room for it each category gets a
 * row as well, and without enough room the last groups share one.
 */
export function useProgressRows(
  { spending, budget }: SpendingViewProps,
  room: number,
): BarListItem[] {
  const { t } = useTranslation();
  const pictureOf = useCategoryPicture();
  const counted = new Set(spending.categories.map(({ id }) => id));
  const groups = expenseGroups(budget)
    .map(({ id, name, hidden, categories }) => ({
      id,
      name,
      // A hidden one only counts in a month that used it.
      categories: categories.filter(
        category =>
          counted.has(category.id) &&
          ((!hidden && !category.hidden) ||
            category.spent !== 0 ||
            category.budgeted !== 0),
      ),
    }))
    .filter(({ categories }) => categories.length > 0);

  const everything: BarListItem = {
    id: 'everything',
    label: t('Everything'),
    hue: 'gray',
    isTotal: true,
    ...amountsOf(spending.categories),
  };
  const roomBelow = Math.max(2, room - 1);
  const fitsCategories = groups.length + counted.size <= roomBelow;
  const shownGroups =
    groups.length <= roomBelow ? groups : groups.slice(0, roomBelow - 1);
  const rest = groups.slice(shownGroups.length);

  const rows = shownGroups.flatMap(
    ({ id, name, categories }): BarListItem[] => {
      const { hue } = pictureOf(categories[0]?.id ?? null);
      const group = { id, label: name, hue, ...amountsOf(categories) };
      if (!fitsCategories) return [group];
      const parts = categories.map(category => ({
        id: category.id,
        label: category.name,
        hue,
        isPart: true,
        ...amountsOf([category]),
      }));
      return [group, ...parts];
    },
  );

  if (rest.length > 0) {
    rows.push({
      id: 'rest',
      label: t('{{count}} more groups', {
        count: rest.length,
        defaultValue_one: '{{count}} more group',
      }),
      hue: 'gray',
      ...amountsOf(rest.flatMap(({ categories }) => categories)),
    });
  }
  return [everything, ...rows];
}
