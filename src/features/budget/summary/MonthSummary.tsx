import { MonthMenu } from '../menus/MonthMenu';

import { BudgetSummary } from './BudgetSummary';
import { useLeadAmount } from './useLeadAmount';

import type { BudgetMonth } from '@/data';
import { Amount, Inline, PlainButton, Popover, Text } from '@/design-system';
import { formatMonth } from '@/lib/months';

/** What a month has left, for months beside each other. It opens the whole summary. */
export function MonthSummary({ budget }: { budget: BudgetMonth }) {
  const month = formatMonth(budget.month, 'MMMM');
  const { title, amount } = useLeadAmount(budget);
  return (
    <Inline gap={4}>
      <Popover
        title={month}
        trigger={
          <PlainButton>
            <Inline as="span" gap={4}>
              <Text size="small" tone="mid">
                {title}
              </Text>
              <Amount value={amount} fraction="hide" tone="negative" />
            </Inline>
          </PlainButton>
        }
      >
        <BudgetSummary budget={budget} />
      </Popover>
      <MonthMenu month={budget.month} />
    </Inline>
  );
}
