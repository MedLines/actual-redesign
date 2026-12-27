import { useTranslation } from 'react-i18next';

import { useHold } from '../shared/useHold';

import type { EnvelopeBudgetMonth } from '@/data';
import { AmountField } from '@/design-system';

/** How much is held for next month, changed in place. */
export function HeldField({ budget }: { budget: EnvelopeBudgetMonth }) {
  const { t } = useTranslation();
  const { setHeld } = useHold(budget);
  return (
    <AmountField
      label={t('Held for next month')}
      look="line"
      fraction="hide"
      value={budget.forNextMonth}
      onChange={() => undefined}
      onCommit={amount => void setHeld(Math.max(0, amount ?? 0))}
    />
  );
}
