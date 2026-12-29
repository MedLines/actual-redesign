import type { ReactNode } from 'react';

import type { TFunction } from 'i18next';

import type { MonthSlots } from './monthSlots';

import type { BudgetMonth, BudgetType } from '@/data';
import type { TableColumn } from '@/design-system';

export type AmountColumn = 'bar' | 'budgeted' | 'spent' | 'balance';

/** The id of a column of one month, for the cells of a row. */
export function columnId(month: string, column: AmountColumn): string {
  return `${month}-${column}`;
}

/** The cells of a row for each month that shows, by the id of their column. */
export function monthCells<Item extends { month: string }>(
  months: readonly Item[],
  cellsOf: (item: Item) => Partial<Record<AmountColumn, ReactNode>>,
): Record<string, ReactNode> {
  return Object.fromEntries(
    months.flatMap(item =>
      Object.entries(cellsOf(item)).map(([column, cell]) => [
        `${item.month}-${column}`,
        cell,
      ]),
    ),
  );
}

/** The categories, then the same columns for each month. */
export function budgetColumns(
  budgets: readonly BudgetMonth[],
  t: TFunction,
  /** Whether the window has room for more space beside the pictures. */
  isRoomy: boolean,
  slots: MonthSlots,
): TableColumn[] {
  const isOnlyMonth = budgets.length === 1;
  const amount = {
    width: isOnlyMonth ? 'amountWide' : 'amountNarrow',
    align: 'end',
  } as const;
  return [
    {
      id: 'picture',
      label: '',
      width: isRoomy ? 'pictureWide' : 'picture',
    },
    { id: 'name', label: '', width: isOnlyMonth ? 'text' : 'name' },
    ...budgets.flatMap(({ month }, position) => {
      const columns: TableColumn[] = [
        ...(position === 0
          ? []
          : [{ id: `${month}-between`, label: '', width: 'between' } as const]),
        {
          id: columnId(month, 'bar'),
          label: isOnlyMonth ? t('Left') : '',
          width: isOnlyMonth ? 'bar' : 'barNarrow',
        },
        { id: columnId(month, 'budgeted'), label: t('Budgeted'), ...amount },
        { id: columnId(month, 'spent'), label: t('Spent'), ...amount },
        { id: columnId(month, 'balance'), label: t('Balance'), ...amount },
      ];
      return columns.map((column, index) => ({
        ...column,
        slot: `${slots[month]}-${index}`,
      }));
    }),
  ];
}

/** Income has a budget in tracking budgeting only. */
export function hasBudgetedIncome(type: BudgetType): boolean {
  return type === 'tracking';
}
