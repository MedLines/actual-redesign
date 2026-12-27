import { useTranslation } from 'react-i18next';

import { useShownMonths } from '../shared/useShownMonths';
import { MonthSummary } from '../summary/MonthSummary';

import { columnId } from './budgetColumns';

import type { BudgetMonth } from '@/data';
import {
  Heading,
  Inline,
  PlainButton,
  TableHeader,
  Text,
} from '@/design-system';
import { NoteButton } from '@/features/notes';
import { formatMonth } from '@/lib/months';

/** The name of each month over its columns, with what is left to budget. */
export function MonthsHeader({ budgets }: { budgets: readonly BudgetMonth[] }) {
  const { t } = useTranslation();
  const { month: chosen, goTo } = useShownMonths();
  return (
    <TableHeader
      title={t('Categories')}
      isSticky
      groups={budgets.map(budget => {
        const name = formatMonth(budget.month, 'MMMM');
        return {
          id: budget.month,
          columnIds: (['bar', 'budgeted', 'spent', 'balance'] as const).map(
            column => columnId(budget.month, column),
          ),
          title: (
            <Inline gap={4}>
              <PlainButton onPress={() => goTo(budget.month)}>
                {budget.month === chosen ? (
                  <Heading level={2}>{name}</Heading>
                ) : (
                  <Text size="title" tone="mid">
                    {name}
                  </Text>
                )}
              </PlainButton>
              <NoteButton noteId={`budget-${budget.month}`} name={name} />
            </Inline>
          ),
          end: <MonthSummary budget={budget} />,
        };
      })}
    />
  );
}
