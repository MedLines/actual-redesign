import { useTranslation } from 'react-i18next';

import type { TransactionForm } from './useTransactionForm';

import { AmountField, Segmented, Stack } from '@/design-system';

type DirectionAmountProps = {
  form: TransactionForm;
  autoFocus?: boolean;
};

/** Which way the money goes, and how much. */
export function DirectionAmount({ form, autoFocus }: DirectionAmountProps) {
  const { t } = useTranslation();
  const { draft, errors, change, pick, commit } = form;
  return (
    <Stack gap={8} align="center">
      <Segmented
        label={t('Payment or deposit')}
        value={draft.direction}
        choices={[
          { id: 'payment', label: t('Payment') },
          { id: 'deposit', label: t('Deposit') },
        ]}
        onChange={direction => pick({ direction })}
      />
      <AmountField
        isLabelHidden
        label={t('Amount')}
        look="large"
        autoFocus={autoFocus}
        value={draft.amount}
        error={errors.amount}
        onChange={amount => change({ amount })}
        onCommit={commit}
      />
    </Stack>
  );
}
