import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { expenseGroups, incomeGroups, shown } from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';

import { AddGroupCard } from './AddGroupCard';
import { budgetColumns } from './budgetColumns';
import { ExpenseGroup } from './ExpenseGroup';
import { IncomeGroup } from './IncomeGroup';
import { MonthsHeader } from './MonthsHeader';
import { TotalsHeader } from './TotalsHeader';
import { useEnterMoves } from './useEnterMoves';

import type { BudgetMonth } from '@/data';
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
  const { showsHidden } = useFolding();
  const moveOnEnter = useEnterMoves();
  const isRoomy = useIsRoomy();
  const columns = useMemo(
    () => budgetColumns(budgets, t, isRoomy),
    [budgets, t, isRoomy],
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
        {budgets.length === 1 ? (
          <TotalsHeader budget={budget} />
        ) : (
          <MonthsHeader budgets={budgets} />
        )}
        {shown(expenseGroups(budget), showsHidden).map(group => (
          <ExpenseGroup
            key={group.id}
            group={group}
            budgets={budgets}
            month={month}
          />
        ))}
        <TableAction>
          <AddGroupCard />
        </TableAction>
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
