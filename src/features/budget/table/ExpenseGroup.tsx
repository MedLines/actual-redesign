import { findCategory, findGroup, hasPlan, shown } from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';

import { monthCells } from './budgetColumns';
import { ExpenseRow } from './ExpenseRow';
import { GroupMenu } from './GroupMenu';
import { GroupSum } from './GroupSum';
import { OrderedRow } from './OrderedRow';
import { useReorder } from './useReorder';

import type {
  BudgetMonth,
  ExpenseCategoryMonth,
  ExpenseGroupMonth,
} from '@/data';
import { Amount, Card, TableGroupHeader } from '@/design-system';

type ExpenseGroupProps = {
  group: ExpenseGroupMonth;
  budgets: readonly BudgetMonth[];
  /** The month the menu of the group works on. */
  month: string;
};

/** The card of one group with its categories. */
export function ExpenseGroup({ group, budgets, month }: ExpenseGroupProps) {
  const { isOpen, toggle, showsHidden } = useFolding();
  const { dropCategory, dropGroup } = useReorder();
  const isUnfolded = isOpen(group.id);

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
        isPlanned: hasPlan(budget),
      };
    });

  return (
    <OrderedRow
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
          onToggle={() => toggle(group.id)}
          actions={<GroupMenu group={group} month={month} />}
          cells={monthCells(budgets, budget => {
            const { budgeted, spent, balance } = groupIn(budget);
            return {
              budgeted: <GroupSum value={budgeted} />,
              spent: <GroupSum value={0 - spent} />,
              balance: (
                <Amount
                  value={balance}
                  fraction="hide"
                  tone={hasPlan(budget) ? 'negative' : 'plain'}
                  size={budgets.length === 1 ? 'title' : 'body'}
                />
              ),
            };
          })}
        />
        {isUnfolded &&
          shown(group.categories, showsHidden).map(category => (
            <OrderedRow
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
            </OrderedRow>
          ))}
      </Card>
    </OrderedRow>
  );
}
