import { useTranslation } from 'react-i18next';

import { type ScheduleForm, signedAmount } from './scheduleForm';
import { TransactionTicks } from './TransactionTicks';

import { type RuleCondition, useTransactions } from '@/data';
import { Stack } from '@/design-system';

type LinkedTransactionsProps = {
  form: ScheduleForm;
  /** The transactions that belonged to it when the dialog opened. */
  initialLinkedIds: readonly string[];
  linkedIds: ReadonlySet<string>;
  onChange: (linkedIds: ReadonlySet<string>) => void;
};

function conditionsOf(form: ScheduleForm): RuleCondition[] {
  const amount = signedAmount(form);
  return [
    { field: 'payee', op: 'is', value: form.payee },
    ...(form.account
      ? [{ field: 'account', op: 'is', value: form.account } as const]
      : []),
    typeof amount === 'number'
      ? {
          field: 'amount',
          op: form.amountOp === 'is' ? 'is' : 'isapprox',
          value: amount,
        }
      : { field: 'amount', op: 'isbetween', value: amount },
  ];
}

/** The payments that belong to the schedule, and the ones that look like it. */
export function LinkedTransactions({
  form,
  initialLinkedIds,
  linkedIds,
  onChange,
}: LinkedTransactionsProps) {
  const { t } = useTranslation();
  const { data: all } = useTransactions();
  const { data: matching } = useTransactions({
    conditions: conditionsOf(form),
    conditionsOp: 'and',
  });
  const canMatch = form.payee !== null && form.amount !== null;
  const wasLinked = new Set(initialLinkedIds);
  const linked = (all?.transactions ?? []).filter(({ id }) =>
    wasLinked.has(id),
  );
  const others = canMatch
    ? (matching?.transactions ?? []).filter(
        ({ id, schedule }) => schedule === null && !wasLinked.has(id),
      )
    : [];

  return (
    <Stack gap={16}>
      <TransactionTicks
        title={t('Linked')}
        transactions={linked}
        selectedIds={linkedIds}
        onChange={onChange}
      >
        {t('Nothing is linked yet.')}
      </TransactionTicks>
      <TransactionTicks
        title={t('Matching, not linked')}
        transactions={others}
        selectedIds={linkedIds}
        onChange={onChange}
      >
        {canMatch
          ? t('No others have this payee, account and amount.')
          : t('Choose a payee and an amount first.')}
      </TransactionTicks>
    </Stack>
  );
}
