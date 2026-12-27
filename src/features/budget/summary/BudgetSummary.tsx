import { BudgetPrompt } from './BudgetPrompt';
import { HoldButton } from './HoldButton';
import { ToBudgetActions } from './ToBudgetActions';
import { useLeadAmount } from './useLeadAmount';
import { useMonthFacts } from './useMonthFacts';

import { type BudgetMonth, TO_BUDGET } from '@/data';
import { AmountSummary, Facts, Stack } from '@/design-system';

/** What leads the month, what to do with it and what it is made of. */
export function BudgetSummary({ budget }: { budget: BudgetMonth }) {
  const { title, amount } = useLeadAmount(budget);
  const facts = useMonthFacts(budget);
  return (
    <Stack gap={12}>
      <AmountSummary
        title={title}
        value={amount}
        tone="negative"
        place={`${budget.month}/${TO_BUDGET}`}
      />
      {budget.type === 'envelope' && (
        <ToBudgetActions budget={budget}>
          <HoldButton budget={budget} />
        </ToBudgetActions>
      )}
      <BudgetPrompt budget={budget} />
      <Facts fraction="hide" facts={facts} />
    </Stack>
  );
}
