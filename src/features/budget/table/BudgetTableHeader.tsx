import { useTranslation } from 'react-i18next';

import { MonthMenu } from '../menus/MonthMenu';
import { hasPlan, plannedExpenses } from '../shared/budgetMonth';
import { useShareWords } from '../shared/useShareWords';
import { useShownMonths } from '../shared/useShownMonths';
import { MonthSummary } from '../summary/MonthSummary';
import { BudgetViewMenu } from '../views/BudgetViewMenu';
import { useBudgetView } from '../views/useBudgetView';
import { useViewNames } from '../views/useViewNames';

import { columnId, monthCells } from './budgetColumns';

import type { BudgetMonth } from '@/data';
import {
  Amount,
  CategoryBar,
  Heading,
  IconButton,
  Inline,
  PlainButton,
  TableHeader,
  Text,
} from '@/design-system';
import { NoteButton } from '@/features/notes';
import { formatMonth } from '@/lib/months';

const nameOf = ({ month }: BudgetMonth) => formatMonth(month, 'MMMM');

/** The totals of one month, over its groups. */
function totalsOf(
  budget: BudgetMonth,
  isPlanned: boolean,
  bar: { tip: string; label: string },
) {
  const { totalSpent, totalBalance } = budget;
  const funds = totalBalance - totalSpent;
  return {
    bar: <CategoryBar share={funds > 0 ? totalBalance / funds : 0} {...bar} />,
    budgeted: <Amount value={plannedExpenses(budget)} fraction="hide" />,
    spent: <Amount value={0 - totalSpent} fraction="hide" />,
    balance: (
      <Amount
        value={totalBalance}
        fraction="hide"
        size="title"
        tone={isPlanned ? 'negative' : 'plain'}
      />
    ),
  };
}

/** The totals of one month, or the names of several with what each has left to budget. */
export function BudgetTableHeader({
  budgets,
  seen,
  budget,
}: {
  budgets: readonly BudgetMonth[];
  /** The same months with only the categories that show, for the totals. */
  seen: readonly BudgetMonth[];
  /** The chosen month. */
  budget: BudgetMonth;
}) {
  const { t } = useTranslation();
  const { month: chosen, goTo } = useShownMonths();
  const { view } = useBudgetView(budget);
  const names = useViewNames(nameOf(budget));
  const wordsOf = useShareWords();
  const [first] = seen;
  const onlyMonth = budgets.length === 1 ? first : undefined;

  // One header for both, so its parts can move to their new place.
  return (
    <TableHeader
      isSticky
      title={
        view
          ? names[view].name
          : onlyMonth
            ? nameOf(onlyMonth)
            : t('Categories')
      }
      actions={
        <>
          <BudgetViewMenu
            budget={budget}
            trigger={
              <IconButton
                icon="filter"
                label={t('Choose what shows')}
                size="small"
                look="quiet"
                isPressed={view !== null}
              />
            }
          />
          {onlyMonth && (
            <NoteButton
              noteId={`budget-${onlyMonth.month}`}
              name={nameOf(onlyMonth)}
              canAdd
            />
          )}
        </>
      }
      cells={
        onlyMonth &&
        monthCells([onlyMonth], each => {
          const isPlanned = hasPlan(budget);
          const { totalBalance: balance, totalSpent: spent } = each;
          const budgeted = plannedExpenses(each);
          const words = wordsOf({ balance, budgeted, spent }, isPlanned);
          return totalsOf(each, isPlanned, {
            tip: words,
            label: t('{{name}}, {{words}}', { name: nameOf(each), words }),
          });
        })
      }
      groups={
        onlyMonth
          ? undefined
          : budgets.map(shown => ({
              id: shown.month,
              isCurrent: shown.month === chosen,
              columnIds: (['bar', 'budgeted', 'spent', 'balance'] as const).map(
                column => columnId(shown.month, column),
              ),
              title: (
                <Inline gap={4}>
                  <PlainButton onPress={() => goTo(shown.month)}>
                    {shown.month === chosen ? (
                      <Heading level={2}>{nameOf(shown)}</Heading>
                    ) : (
                      <Text size="title" tone="mid">
                        {nameOf(shown)}
                      </Text>
                    )}
                  </PlainButton>
                  <NoteButton
                    noteId={`budget-${shown.month}`}
                    name={nameOf(shown)}
                  />
                  <MonthMenu
                    month={shown.month}
                    size="small"
                    appears="onRowHover"
                  />
                </Inline>
              ),
              end: (
                <MonthSummary budget={shown} isQuiet={shown.month !== chosen} />
              ),
            }))
      }
    />
  );
}
