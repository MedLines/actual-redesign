import { css } from '@emotion/css';

import { findCategory, findGroup, shown } from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';

import { monthCells } from './budgetColumns';
import { ExpenseRow } from './ExpenseRow';
import { GroupMenu } from './GroupMenu';
import { GroupSum } from './GroupSum';
import { ShareOfIncome } from './ShareOfIncome';
import { useReorder } from './useReorder';

import type {
  BudgetMonth,
  ExpenseCategoryMonth,
  ExpenseGroupMonth,
} from '@/data';
import { Amount, Card, MovableRow, TableGroupHeader } from '@/design-system';

// At the end of the bars. It takes the room that the name leaves, or goes.
const shareClass = css({ flex: 1, minWidth: 0, containerType: 'inline-size' });
const shareWordsClass = css({
  display: 'flex',
  justifyContent: 'flex-end',
  '@container (max-width: 75px)': { display: 'none' },
});

type ExpenseGroupProps = {
  group: ExpenseGroupMonth;
  budgets: readonly BudgetMonth[];
  /** The months with a plan, where something can be over it. */
  planned: ReadonlySet<string>;
  /** The month the menu of the group works on. */
  month: string;
  /** With a part of its categories, which then always show. */
  isInView?: boolean;
};

/** The card of one group with its categories. */
export function ExpenseGroup({
  group,
  budgets,
  planned,
  month,
  isInView = false,
}: ExpenseGroupProps) {
  const { isOpen, toggle, showsHidden } = useFolding();
  const { dropCategory, dropGroup } = useReorder();
  const onlyMonth = budgets.length === 1 ? budgets[0] : undefined;
  const isUnfolded = isInView || isOpen(group.id);

  const groupIn = (budget: BudgetMonth) => {
    const inMonth = findGroup(budget, group.id);
    return inMonth && !inMonth.is_income ? inMonth : group;
  };
  const monthsOf = (category: ExpenseCategoryMonth) =>
    budgets.map(budget => {
      const inMonth = findCategory(budget, category.id);
      return {
        month: budget.month,
        category: inMonth && !inMonth.is_income ? inMonth : category,
        isPlanned: planned.has(budget.month),
      };
    });

  return (
    <MovableRow
      group="category-group"
      accepts={['category']}
      id={group.id}
      label={group.name}
      onMove={dropGroup}
    >
      <Card inset="list">
        <TableGroupHeader
          title={group.name}
          isOpen={isUnfolded}
          onToggle={isInView ? undefined : () => toggle(group.id)}
          actions={
            <>
              <GroupMenu group={group} month={month} />
              {onlyMonth && !isInView && (
                <div className={shareClass}>
                  <div className={shareWordsClass}>
                    <ShareOfIncome group={group} budget={onlyMonth} />
                  </div>
                </div>
              )}
            </>
          }
          cells={monthCells(budgets, budget => {
            const { budgeted, spent, balance } = groupIn(budget);
            return {
              budgeted: <GroupSum value={budgeted} />,
              spent: <GroupSum value={0 - spent} />,
              balance: (
                <Amount
                  value={balance}
                  fraction="hide"
                  tone={planned.has(budget.month) ? 'negative' : 'plain'}
                  size={budgets.length === 1 ? 'title' : 'body'}
                />
              ),
            };
          })}
        />
        {isUnfolded &&
          shown(group.categories, showsHidden).map(category => (
            <MovableRow
              key={category.id}
              group="category"
              id={category.id}
              label={category.name}
              onMove={dropCategory}
            >
              <ExpenseRow
                category={category}
                isDimmed={category.hidden || group.hidden}
                type={budgets[0]?.type ?? 'envelope'}
                noteMonth={month}
                months={monthsOf(category)}
              />
            </MovableRow>
          ))}
      </Card>
    </MovableRow>
  );
}
