import { css } from '@emotion/css';

import { BudgetSummary } from './BudgetSummary';
import { useLeadAmount } from './useLeadAmount';

import type { BudgetMonth } from '@/data';
import { Amount, PlainButton, Popover, Text, theme } from '@/design-system';
import { formatMonth } from '@/lib/months';

/** Without room for both, the words go below the edge and the amount stays. */
const lineClass = css({
  display: 'flex',
  flexWrap: 'wrap-reverse',
  alignItems: 'baseline',
  alignContent: 'flex-end',
  justifyContent: 'flex-end',
  columnGap: theme.space[4],
  height: theme.space[24],
  overflow: 'hidden',
});

/** What a month has left, for months beside each other. It opens the whole summary. */
export function MonthSummary({
  budget,
  isQuiet,
}: {
  budget: BudgetMonth;
  /** Beside the month that was chosen. */
  isQuiet: boolean;
}) {
  const month = formatMonth(budget.month, 'MMMM');
  const { title, amount } = useLeadAmount(budget);
  return (
    <Popover
      title={month}
      trigger={
        <PlainButton>
          <span className={lineClass}>
            <Text size="small" tone="mid">
              {title}
            </Text>
            <Amount
              value={amount}
              fraction="hide"
              tone={isQuiet && amount >= 0 ? 'dim' : 'negative'}
            />
          </span>
        </PlainButton>
      }
    >
      <BudgetSummary budget={budget} />
    </Popover>
  );
}
