import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePreviewText } from './usePreviewText';
import type { RuleRun } from './useRuleRun';

import { type Transaction, useDates, usePayees, useTransactions } from '@/data';
import { Button, Checkbox, Stack, Text } from '@/design-system';
import { PaidAmount, TickRow } from '@/features/shared';

const SHOWN_AT_FIRST = 6;

function withParts(transactions: readonly Transaction[]): Transaction[] {
  return transactions.flatMap(transaction => [
    transaction,
    ...transaction.subtransactions,
  ]);
}

/** The transactions a rule would change, to pick from. */
export function PreviewList({ run }: { run: RuleRun }) {
  const { t } = useTranslation();
  const { format } = useDates();
  const { data } = useTransactions();
  const { data: payees = [] } = usePayees();
  const textOf = usePreviewText();
  const [showsAll, setShowsAll] = useState(false);
  const { previews = [], picked, toggle, toggleAll } = run;
  const transactionOf = new Map(
    withParts(data?.transactions ?? []).map(item => [item.id, item]),
  );
  const pickedIds = new Set(picked.map(({ transactionId }) => transactionId));
  const shown = showsAll ? previews : previews.slice(0, SHOWN_AT_FIRST);

  return (
    <Stack gap={8}>
      {previews.length > 1 && (
        <Checkbox
          isSelected={picked.length === previews.length}
          isIndeterminate={picked.length > 0 && picked.length < previews.length}
          onChange={toggleAll}
        >
          {t('Select all')}
        </Checkbox>
      )}
      {shown.map(preview => {
        const transaction = transactionOf.get(preview.transactionId);
        if (!transaction) return null;
        const payee =
          payees.find(({ id }) => id === transaction.payee)?.name ??
          t('No payee');
        return (
          <TickRow
            key={transaction.id}
            isSelected={pickedIds.has(transaction.id)}
            onChange={isPicked => toggle(transaction.id, isPicked)}
            end={<PaidAmount value={transaction.amount} fraction="auto" />}
          >
            <Stack gap={0}>
              <Text wrap="truncate">
                {t('{{payee}}, {{date}}', {
                  payee,
                  date: format(transaction.date, 'MMM d, yyyy'),
                })}
              </Text>
              <Text size="small" tone="soft" wrap="truncate">
                {textOf(preview)}
              </Text>
            </Stack>
          </TickRow>
        );
      })}
      {shown.length < previews.length && (
        <div>
          <Button size="small" onPress={() => setShowsAll(true)}>
            {t('Show all {{count}}', { count: previews.length })}
          </Button>
        </div>
      )}
    </Stack>
  );
}
