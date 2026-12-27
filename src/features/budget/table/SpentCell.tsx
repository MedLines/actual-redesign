import { useTranslation } from 'react-i18next';

import { useCategoryDialogs } from '../shared/budgetDialogs';

import { Amount, PlainButton, useFormat } from '@/design-system';

type SpentCellProps = {
  category: { id: string; name: string };
  month: string;
  /** Positive, whether it was spent or received. */
  amount: number;
  kind: 'spent' | 'received';
};

/** Opens the transactions behind the amount. */
export function SpentCell({ category, month, amount, kind }: SpentCellProps) {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { openTransactions } = useCategoryDialogs();
  const values = {
    name: category.name,
    amount: formatAmount(amount, { fraction: 'hide' }),
  };
  return (
    <PlainButton
      label={
        kind === 'spent'
          ? t('{{name}}, spent {{amount}}. See transactions', values)
          : t('{{name}}, received {{amount}}. See transactions', values)
      }
      onPress={() => openTransactions({ month, categoryId: category.id })}
    >
      <Amount
        value={amount}
        fraction="hide"
        weight={kind === 'spent' ? 'regular' : 'medium'}
        tone={kind === 'spent' || amount === 0 ? 'dim' : 'plain'}
      />
    </PlainButton>
  );
}
