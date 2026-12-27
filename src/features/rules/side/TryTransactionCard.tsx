import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { TryResult } from './TryResult';
import { useExampleTransaction } from './useExampleTransaction';

import {
  AmountField,
  Card,
  Heading,
  Stack,
  TextField,
  theme,
} from '@/design-system';

const fieldsClass = css({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 5fr) minmax(0, 2fr)',
  gap: theme.space[8],
});

type TryTransactionCardProps = {
  /** The last card at the side reaches the bottom of the window. */
  isStretched?: boolean;
};

/** Shows what the rules make of a transaction before a bank sends one like it. */
export function TryTransactionCard({
  isStretched = false,
}: TryTransactionCardProps) {
  const { t } = useTranslation();
  const example = useExampleTransaction();
  const [typedPayee, setPayee] = useState<string | null>(null);
  const [typedAmount, setAmount] = useState<number | null | undefined>();
  const payee = typedPayee ?? example.payee;
  const amount = typedAmount === undefined ? example.amount : typedAmount;
  return (
    <Card isStretched={isStretched}>
      <Stack gap={12}>
        <Heading level={2}>{t('Try a transaction')}</Heading>
        <div className={fieldsClass}>
          <TextField
            label={t('Payee, as the bank writes it')}
            isLabelHidden
            placeholder={t('Payee')}
            value={payee}
            onChange={setPayee}
          />
          <AmountField
            label={t('Amount')}
            isLabelHidden
            align="end"
            value={amount}
            onChange={setAmount}
          />
        </div>
        <TryResult payee={payee.trim()} amount={amount ?? 0} />
      </Stack>
    </Card>
  );
}
