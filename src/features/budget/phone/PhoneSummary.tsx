import { budgetDialogs } from '../shared/budgetDialogs';
import { BudgetPrompt } from '../summary/BudgetPrompt';
import { ToBudgetActions } from '../summary/ToBudgetActions';
import { UncategorizedNotice } from '../summary/UncategorizedNotice';
import { useLeadAmount } from '../summary/useLeadAmount';
import { useOverspent } from '../summary/useOverspent';
import { useUncategorized } from '../summary/useUncategorized';

import { type BudgetMonth, TO_BUDGET } from '@/data';
import { AmountSummary, Card, Stack } from '@/design-system';
import { useDialog } from '@/navigation';

/** What leads the month on a phone. The title opens what it is made of. */
export function PhoneSummary({ budget }: { budget: BudgetMonth }) {
  const { open } = useDialog(budgetDialogs.month);
  const overspent = useOverspent(budget);
  const uncategorized = useUncategorized(budget.month);
  const { title, amount } = useLeadAmount(budget);
  return (
    <Card>
      <Stack gap={12}>
        <AmountSummary
          title={title}
          value={amount}
          tone="negative"
          place={`${budget.month}/${TO_BUDGET}`}
          onTitlePress={() => open(budget.month)}
          end={
            budget.type === 'envelope' && (
              <ToBudgetActions budget={budget} isShort />
            )
          }
        />
        <BudgetPrompt budget={budget} />
        {overspent.length > 0 && uncategorized && (
          <UncategorizedNotice month={budget.month} list={uncategorized} />
        )}
      </Stack>
    </Card>
  );
}
