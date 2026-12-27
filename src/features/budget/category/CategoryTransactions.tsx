import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import type { CategoryMonth } from '../shared/budgetMonth';
import { useAddInMonth } from '../shared/useAddInMonth';

import { amountIn, categoryQuery } from './categoryQuery';

import {
  type Transaction,
  useDates,
  useIsReadOnly,
  usePayees,
  useTransactions,
} from '@/data';
import {
  Amount,
  Button,
  Inline,
  PlainButton,
  Stack,
  Text,
  theme,
} from '@/design-system';
import { formatMonth } from '@/lib/months';
import { useDialog } from '@/navigation';

const rowClass = css({
  display: 'flex',
  flex: 1,
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.space[12],
  minWidth: 0,
  minHeight: '40px',
});

/** What the category was spent on, each one to open where it can change. */
export function CategoryTransactions({
  category,
  month,
}: {
  category: CategoryMonth;
  month: string;
}) {
  const { t } = useTranslation();
  const isReadOnly = useIsReadOnly();
  const { format } = useDates();
  const ref = { month, categoryId: category.id };
  const { data: list } = useTransactions({
    ...categoryQuery(ref),
    scope: 'on-budget',
  });
  const { data: payees = [] } = usePayees();
  const { open } = useDialog('transaction');
  const addTransaction = useAddInMonth();
  const transactions = list?.transactions ?? [];
  const row = (transaction: Transaction) => (
    <div className={rowClass}>
      <Text wrap="truncate">
        {payees.find(({ id }) => id === transaction.payee)?.name ??
          t('No payee')}
      </Text>
      <Inline gap={12}>
        <Text size="small" tone="mid" wrap="none">
          {format(transaction.date, 'EEE, MMM d')}
        </Text>
        <Amount value={amountIn(transaction, category.id)} />
      </Inline>
    </div>
  );

  return (
    <Stack gap={4}>
      <Inline justify="between">
        <Text size="small" tone="mid">
          {transactions.length > 0
            ? t('{{count}} transactions', {
                count: transactions.length,
                defaultValue_one: '{{count}} transaction',
              })
            : t('No transactions in {{month}}', {
                month: formatMonth(month, 'MMMM'),
              })}
        </Text>
        {!isReadOnly && (
          <Button
            variant="quiet"
            size="small"
            icon="plus"
            onPress={() => addTransaction(ref)}
          >
            {t('Add')}
          </Button>
        )}
      </Inline>
      {transactions.map(transaction =>
        isReadOnly ? (
          <Fragment key={transaction.id}>{row(transaction)}</Fragment>
        ) : (
          <PlainButton
            key={transaction.id}
            isFullWidth
            onPress={() => open(transaction.id)}
          >
            {row(transaction)}
          </PlainButton>
        ),
      )}
    </Stack>
  );
}
