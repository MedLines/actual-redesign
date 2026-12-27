import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { expenseGroups, incomeGroups, shown } from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';

import { AddGroupCard } from './AddGroupCard';
import { budgetColumns } from './budgetColumns';
import { BudgetTableHeader } from './BudgetTableHeader';
import { ExpenseGroup } from './ExpenseGroup';
import { IncomeGroup } from './IncomeGroup';
import { useMonthSlots } from './monthSlots';
import { useEnterMoves } from './useEnterMoves';

import { type BudgetMonth, useIsReadOnly } from '@/data';
import { Table, TableAction, useIsRoomy } from '@/design-system';
import { formatMonth } from '@/lib/months';

const fillClass = css({ display: 'flex', flex: 1, flexDirection: 'column' });

type BudgetTableProps = {
  /** One to three months. */
  budgets: readonly BudgetMonth[];
  /** The chosen month. Its groups and categories make the rows. */
  budget: BudgetMonth;
};

/** Every category with its bar and its amounts, for one month or several. */
export function BudgetTable({ budgets, budget }: BudgetTableProps) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { showsHidden } = useFolding();
  const moveOnEnter = useEnterMoves();
  const isRoomy = useIsRoomy();
  const slots = useMonthSlots(budgets.map(each => each.month));
  const columns = useMemo(
    () => budgetColumns(budgets, t, isRoomy, slots),
    [budgets, t, isRoomy, slots],
  );
  const { month } = budget;

  return (
    <div className={fillClass} onKeyDown={moveOnEnter}>
      <Table
        label={t('Budget of {{month}}', {
          month: budgets
            .map(shownBudget => formatMonth(shownBudget.month, 'MMMM yyyy'))
            .join(', '),
        })}
        columns={columns}
      >
        <BudgetTableHeader budgets={budgets} />
        {shown(expenseGroups(budget), showsHidden).map(group => (
          <ExpenseGroup
            key={group.id}
            group={group}
            budgets={budgets}
            month={month}
          />
        ))}
        {!isReadOnly && (
          <TableAction>
            <AddGroupCard />
          </TableAction>
        )}
        {incomeGroups(budget).map(group => (
          <IncomeGroup
            key={group.id}
            group={group}
            budgets={budgets}
            month={month}
          />
        ))}
      </Table>
    </div>
  );
}
