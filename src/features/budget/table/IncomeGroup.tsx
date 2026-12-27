import { useTranslation } from 'react-i18next';

import { findCategory, findGroup, shown } from '../shared/budgetMonth';
import { useFolding } from '../shared/useFolding';

import { hasBudgetedIncome, monthCells } from './budgetColumns';
import { GroupMenu } from './GroupMenu';
import { GroupSum } from './GroupSum';
import { IncomeRow } from './IncomeRow';
import { OrderedRow } from './OrderedRow';
import { useReorder } from './useReorder';

import type {
  BudgetMonth,
  IncomeCategoryMonth,
  IncomeGroupMonth,
} from '@/data';
import { Amount, Card, TableGroupHeader, Text } from '@/design-system';

type IncomeGroupProps = {
  group: IncomeGroupMonth;
  budgets: readonly BudgetMonth[];
  month: string;
};

/** The card with everything that came in. */
export function IncomeGroup({ group, budgets, month }: IncomeGroupProps) {
  const { t } = useTranslation();
  const { isOpen, toggle, showsHidden } = useFolding();
  const { dropCategory } = useReorder();
  const type = budgets[0]?.type ?? 'envelope';
  const isUnfolded = isOpen(group.id);

  const groupIn = (budget: BudgetMonth) => {
    const inMonth = findGroup(budget, group.id);
    return inMonth?.is_income ? inMonth : group;
  };
  const monthsOf = (category: IncomeCategoryMonth) =>
    budgets.map(budget => {
      const inMonth = findCategory(budget, category.id);
      return {
        month: budget.month,
        category: inMonth?.is_income ? inMonth : category,
      };
    });

  return (
    <Card inset="list" isStretched>
      <TableGroupHeader
        title={group.name}
        isOpen={isUnfolded}
        onToggle={() => toggle(group.id)}
        actions={<GroupMenu group={group} month={month} />}
        cells={monthCells(budgets, budget => {
          const { received, budgeted } = groupIn(budget);
          return {
            budgeted: hasBudgetedIncome(type) && <GroupSum value={budgeted} />,
            spent: (
              <Text size="small" tone="mid">
                {t('Received')}
              </Text>
            ),
            balance: (
              <Amount
                value={received}
                fraction="hide"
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
            group="income-category"
            id={category.id}
            label={category.name}
            onMove={dropCategory}
          >
            <IncomeRow
              category={category}
              isDimmed={category.hidden}
              type={type}
              noteMonth={month}
              months={monthsOf(category)}
            />
          </OrderedRow>
        ))}
    </Card>
  );
}
