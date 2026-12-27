import { useTranslation } from 'react-i18next';

import { hasPlan, plannedExpenses } from '../shared/budgetMonth';

import { monthCells } from './budgetColumns';

import type { BudgetMonth } from '@/data';
import { Amount, CategoryBar, TableHeader } from '@/design-system';
import { NoteButton } from '@/features/notes';
import { formatMonth } from '@/lib/months';

/** The totals of the month over its groups. */
export function TotalsHeader({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  const { month, totalSpent, totalBalance } = budget;
  const monthName = formatMonth(month, 'MMMM');
  const funds = totalBalance - totalSpent;
  return (
    <TableHeader
      title={t('All of {{month}}', { month: monthName })}
      isSticky
      actions={
        <NoteButton noteId={`budget-${month}`} name={monthName} canAdd />
      }
      cells={monthCells([budget], () => ({
        bar: <CategoryBar share={funds > 0 ? totalBalance / funds : 0} />,
        budgeted: <Amount value={plannedExpenses(budget)} fraction="hide" />,
        spent: <Amount value={0 - totalSpent} fraction="hide" />,
        balance: (
          <Amount
            value={totalBalance}
            fraction="hide"
            size="title"
            tone={hasPlan(budget) ? 'negative' : 'plain'}
          />
        ),
      }))}
    />
  );
}
