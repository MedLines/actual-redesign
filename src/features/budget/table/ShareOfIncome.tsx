import { useTranslation } from 'react-i18next';

import type { BudgetMonth, ExpenseGroupMonth } from '@/data';
import { Facts, PlainButton, Popover, Text, useFormat } from '@/design-system';
import { formatMonth } from '@/lib/months';

type ShareOfIncomeProps = {
  group: ExpenseGroupMonth;
  budget: BudgetMonth;
};

/** How much of what came in this month the group gets. A press says how much of it is spent. */
export function ShareOfIncome({ group, budget }: ShareOfIncomeProps) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { totalIncome: income } = budget;
  const percent = (amount: number) => Math.round((amount / income) * 100);
  const budgeted = percent(group.budgeted);
  // With only the first money of the month in, a share says nothing yet.
  if (income <= 0 || group.budgeted <= 0 || budgeted > 100) return null;
  const share = (amount: number) =>
    t('{{amount}}, {{percent}}%', {
      amount: formatAmount(amount),
      percent: percent(amount),
    });
  return (
    <Popover
      title={t('{{name}} and your income', { name: group.name })}
      trigger={
        <PlainButton>
          <Text size="small" tone="dim" wrap="none">
            {t('{{percent}}% of income', { percent: budgeted })}
          </Text>
        </PlainButton>
      }
    >
      <Facts
        facts={[
          {
            id: 'income',
            label: t('Came in, in {{month}}', {
              month: formatMonth(budget.month, 'MMMM'),
            }),
            value: income,
          },
          {
            id: 'budgeted',
            label: t('Budgeted'),
            value: share(group.budgeted),
          },
          { id: 'spent', label: t('Spent'), value: share(0 - group.spent) },
        ]}
      />
    </Popover>
  );
}
