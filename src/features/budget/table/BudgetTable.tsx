import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import {
  expenseGroups,
  hasPlan,
  incomeGroups,
  shown,
} from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';
import { onlyCategories } from '../views/budgetViews';
import { EmptyView } from '../views/EmptyView';
import { useBudgetView } from '../views/useBudgetView';

import { AddGroupCard } from './AddGroupCard';
import { budgetColumns } from './budgetColumns';
import { BudgetTableHeader } from './BudgetTableHeader';
import { ExpenseGroup } from './ExpenseGroup';
import { IncomeGroup } from './IncomeGroup';
import { useMonthSlots } from './monthSlots';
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
  const slots = useMonthSlots(budgets.map(each => each.month));
  const columns = useMemo(
    () => budgetColumns(budgets, t, isRoomy, slots),
    [budgets, t, isRoomy, slots],
  );
  const { month } = budget;
  const { view, ids } = useBudgetView(budget);
  const seen = view ? budgets.map(each => onlyCategories(each, ids)) : budgets;
  const chosen = view ? onlyCategories(budget, ids) : budget;
  // Asked of the whole month: what shows may have no plan of its own.
  const planned = new Set(budgets.filter(hasPlan).map(each => each.month));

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
        <BudgetTableHeader budgets={budgets} seen={seen} budget={budget} />
        {shown(expenseGroups(chosen), showsHidden).map(group => (
          <ExpenseGroup
            key={group.id}
            group={group}
            budgets={seen}
            planned={planned}
            month={month}
            isInView={view !== null}
          />
        ))}
        {view ? (
          ids.size === 0 && (
            <TableAction>
              <EmptyView budget={budget} view={view} />
            </TableAction>
          )
        ) : (
          <TableAction>
            <AddGroupCard />
          </TableAction>
        )}
        {incomeGroups(chosen).map(group => (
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
