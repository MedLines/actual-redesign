import { useTranslation } from 'react-i18next';

import { leftToSplit } from './transactionDraft';
import type { TransactionForm } from './useTransactionForm';

import { useMoney } from '@/data';
import { Button, Inline, Text } from '@/design-system';

/** More parts, and what they do not account for yet. */
export function SplitTotal({ form }: { form: TransactionForm }) {
  const { t } = useTranslation();
  const { format } = useMoney();
  const { draft, errors, addPart, spread } = form;
  const left = leftToSplit(draft);
  return (
    <Inline gap={8} layout="wrap">
      <Button size="small" icon="plus" onPress={addPart}>
        {t('Add split')}
      </Button>
      <Button size="small" isDisabled={left === 0} onPress={spread}>
        {t('Spread the rest')}
      </Button>
      <span role="status">
        <Text size="small" tone={errors.parts ? 'negative' : 'soft'}>
          {errors.parts ??
            (left === 0
              ? draft.amount !== null && t('All split')
              : t('Left to split {{amount}}', { amount: format(left) }))}
        </Text>
      </span>
    </Inline>
  );
}
