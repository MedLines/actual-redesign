import { useTranslation } from 'react-i18next';

import { useHold } from '../shared/useHold';

import type { EnvelopeBudgetMonth } from '@/data';
import { Button, useFormat } from '@/design-system';

type HoldButtonProps = {
  budget: EnvelopeBudgetMonth;
  /** Says how much it holds, where the amount does not stand above it. */
  hasAmount?: boolean;
};

/** Keeps everything that is left for next month. */
export function HoldButton({ budget, hasAmount = false }: HoldButtonProps) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { hold } = useHold(budget);
  return (
    <Button isFullWidth onPress={() => void hold(budget.toBudget)}>
      {hasAmount
        ? t('Hold {{amount}} for next month', {
            amount: formatAmount(budget.toBudget),
          })
        : t('Hold for next month')}
    </Button>
  );
}
