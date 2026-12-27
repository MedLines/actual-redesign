import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { budgetDialogs } from '../shared/budgetDialogs';
import { useMonthSpending } from '../spending/useMonthSpending';
import { useShortAmount } from '../spending/useShortAmount';

import type { BudgetMonth } from '@/data';
import {
  AmountSummary,
  Card,
  CategoryBar,
  PlainButton,
  Text,
  theme,
} from '@/design-system';
import { formatMonth } from '@/lib/months';
import { useDialog } from '@/navigation';

const contentClass = css({
  display: 'grid',
  flex: 1,
  gap: theme.space[8],
  minWidth: 0,
});

/** What was spent this month against its budget. It opens the four ways to look at it. */
export function SpendingPreview({ budget }: { budget: BudgetMonth }) {
  const { t } = useTranslation();
  const short = useShortAmount();
  const { open } = useDialog(budgetDialogs.spending);
  const spending = useMonthSpending(budget);
  if (!spending) return null;

  const { month, spent, budgeted, dayCount, daysPassed } = spending;
  const isUnderway = daysPassed > 0 && daysPassed < dayCount && budgeted > 0;
  const share = budgeted > 0 ? spent / budgeted : 0;
  return (
    <Card>
      <PlainButton isFullWidth onPress={() => open()}>
        <div className={contentClass}>
          <AmountSummary
            title={t('Spent in {{month}}', {
              month: formatMonth(month, 'MMMM'),
            })}
            value={spent}
            aside={
              budgeted > 0 && (
                <Text tone="mid">
                  {t('of {{amount}}', { amount: short(budgeted) })}
                </Text>
              )
            }
          />
          <CategoryBar
            size="large"
            hue="leaf"
            share={share > 1 ? -1 : Math.max(0, share)}
            today={isUnderway ? daysPassed / dayCount : undefined}
          />
        </div>
      </PlainButton>
    </Card>
  );
}
