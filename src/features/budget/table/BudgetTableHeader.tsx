import { useTranslation } from 'react-i18next';

import { hasPlan, plannedExpenses } from '../shared/budgetMonth';
import { useShownMonths } from '../shared/useShownMonths';
import { MonthSummary } from '../summary/MonthSummary';

import { columnId, monthCells } from './budgetColumns';

import type { BudgetMonth } from '@/data';
import {
  Amount,
  CategoryBar,
  Heading,
  Inline,
  PlainButton,
  TableHeader,
  Text,
} from '@/design-system';
import { NoteButton } from '@/features/notes';
import { formatMonth } from '@/lib/months';

const nameOf = ({ month }: BudgetMonth) => formatMonth(month, 'MMMM');

/** The totals of one month, over its groups. */
function totalsOf(budget: BudgetMonth) {
  const { totalSpent, totalBalance } = budget;
  const funds = totalBalance - totalSpent;
  return {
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
  };
}

/** The totals of one month, or the names of several with what each has left to budget. */
export function BudgetTableHeader({
  budgets,
}: {
  budgets: readonly BudgetMonth[];
}) {
  const { t } = useTranslation();
  const { month: chosen, goTo } = useShownMonths();
  const [first] = budgets;
  const onlyMonth = budgets.length === 1 ? first : undefined;

  // One header for both, so its parts can move to their new place.
  return (
    <TableHeader
      isSticky
      title={
        onlyMonth
          ? t('All of {{month}}', { month: nameOf(onlyMonth) })
          : t('Categories')
      }
      actions={
        onlyMonth && (
          <NoteButton
            noteId={`budget-${onlyMonth.month}`}
            name={nameOf(onlyMonth)}
            canAdd
          />
        )
      }
      cells={onlyMonth && monthCells([onlyMonth], totalsOf)}
      groups={
        onlyMonth
          ? undefined
          : budgets.map(budget => ({
              id: budget.month,
              columnIds: (['bar', 'budgeted', 'spent', 'balance'] as const).map(
                column => columnId(budget.month, column),
              ),
              title: (
                <Inline gap={4}>
                  <PlainButton onPress={() => goTo(budget.month)}>
                    {budget.month === chosen ? (
                      <Heading level={2}>{nameOf(budget)}</Heading>
                    ) : (
                      <Text size="title" tone="mid">
                        {nameOf(budget)}
                      </Text>
                    )}
                  </PlainButton>
                  <NoteButton
                    noteId={`budget-${budget.month}`}
                    name={nameOf(budget)}
                  />
                </Inline>
              ),
              end: <MonthSummary budget={budget} />,
            }))
      }
    />
  );
}
