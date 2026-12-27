import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Direction } from '../form/transactionDraft';

import type { BulkValue } from './bulkChange';
import { BulkValueField } from './BulkValueField';
import type { ChangeableField } from './changeableFields';
import { useBulkChange } from './useBulkChange';

import { type Transaction, useDates } from '@/data';
import { Button, Dialog, Stack, Text } from '@/design-system';

type ChangeDialogProps = {
  field: ChangeableField;
  transactions: readonly Transaction[];
  isOpen: boolean;
  onClose: () => void;
};

/** What the field holds now, when that is the same everywhere. */
function startValue(
  field: ChangeableField,
  transactions: readonly Transaction[],
  today: string,
): BulkValue {
  const [first] = transactions;
  const isShared = (name: 'date' | 'account' | 'payee' | 'category') =>
    transactions.every(row => row[name] === first?.[name]);
  switch (field) {
    case 'date':
      return { field, value: isShared('date') ? (first?.date ?? null) : today };
    case 'notes':
      return transactions.length === 1
        ? { field, value: first?.notes ?? '', mode: 'replace' }
        : { field, value: '', mode: 'after' };
    case 'amount':
      return {
        field,
        value: transactions.length === 1 ? Math.abs(first?.amount ?? 0) : null,
      };
    default:
      return {
        field,
        value: isShared(field) ? (first?.[field] ?? null) : null,
      };
  }
}

/** Changes one field of the picked transactions. */
export function ChangeDialog({
  field,
  transactions,
  isOpen,
  onClose,
}: ChangeDialogProps) {
  const { t } = useTranslation();
  const { today } = useDates();
  const [change, setChange] = useState(() =>
    startValue(field, transactions, today),
  );
  const [direction, setDirection] = useState<Direction>(
    transactions.every(({ amount }) => amount > 0) ? 'deposit' : 'payment',
  );
  const [error, setError] = useState<string>();
  const { fitting, run, isPending } = useBulkChange();
  const count = transactions.length;
  const lockedCount = transactions.filter(row => row.reconciled).length;

  const titles: Record<ChangeableField, string> = {
    date: t('Change the date of {{count}} transactions', {
      count,
      defaultValue_one: 'Change the date of {{count}} transaction',
    }),
    account: t('Change the account of {{count}} transactions', {
      count,
      defaultValue_one: 'Change the account of {{count}} transaction',
    }),
    payee: t('Change the payee of {{count}} transactions', {
      count,
      defaultValue_one: 'Change the payee of {{count}} transaction',
    }),
    notes: t('Change the notes of {{count}} transactions', {
      count,
      defaultValue_one: 'Change the notes of {{count}} transaction',
    }),
    category: t('Change the category of {{count}} transactions', {
      count,
      defaultValue_one: 'Change the category of {{count}} transaction',
    }),
    amount: t('Change the amount of {{count}} transactions', {
      count,
      defaultValue_one: 'Change the amount of {{count}} transaction',
    }),
  };

  const problemWith = (value: BulkValue): string | undefined => {
    if (value.field === 'amount' && value.value === null) {
      return t('Type an amount.');
    }
    if (value.field === 'account' && value.value === null) {
      return t('Choose an account.');
    }
    if (fitting(transactions, value).length > 0) return undefined;
    if (value.field === 'category') {
      return t('Splits and transfers do not take one category.');
    }
    return value.field === 'amount'
      ? t('Open a split to change its amounts.')
      : t('The payee of a transfer is its other account.');
  };

  const save = async () => {
    const problem = problemWith(change);
    setError(problem);
    if (problem !== undefined) return;
    const isPayment = direction === 'payment';
    await run(
      transactions,
      change.field === 'amount' && change.value !== null && isPayment
        ? { ...change, value: 0 - change.value }
        : change,
    );
    onClose();
  };

  return (
    <Dialog
      title={titles[field]}
      isOpen={isOpen}
      onOpenChange={onClose}
      onSubmit={() => void save()}
      actions={
        <Button
          variant="main"
          size="large"
          type="submit"
          isFullWidth
          isDisabled={isPending}
        >
          {isPending ? t('Saving…') : t('Save')}
        </Button>
      }
    >
      <Stack gap={12}>
        <BulkValueField
          change={change}
          direction={direction}
          hasNotesMode={count > 1}
          error={error}
          onChange={next => {
            setChange(next);
            setError(undefined);
          }}
          onDirectionChange={setDirection}
        />
        {lockedCount > 0 && (
          <Text as="p" size="small" tone="soft">
            {t(
              '{{count}} of them are reconciled. This may put your reconciliation out of balance.',
              {
                count: lockedCount,
                defaultValue_one:
                  '{{count}} of them is reconciled. This may put your reconciliation out of balance.',
              },
            )}
          </Text>
        )}
      </Stack>
    </Dialog>
  );
}
