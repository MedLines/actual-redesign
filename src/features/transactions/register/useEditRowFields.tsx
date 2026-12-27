import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { CategoryPlace } from '../form/CategoryPlace';
import { FormCategoryField } from '../form/FormCategoryField';
import type { Direction } from '../form/transactionDraft';
import type { TransactionForm } from '../form/useTransactionForm';
import { AccountPicker } from '../pickers/AccountPicker';
import { PayeePicker } from '../pickers/PayeePicker';
import type { CategoryKind } from '../shared/useTransactionNames';

import type { RegisterColumnId } from './registerColumns';

import {
  AmountField,
  ClearedMark,
  DateField,
  TextField,
} from '@/design-system';

type EditRowFieldsOptions = {
  form: TransactionForm;
  categoryKind: CategoryKind;
  isLocked: boolean;
};

/** The fields of the row, by the column they stand in. */
export function useEditRowFields({
  form,
  categoryKind,
  isLocked,
}: EditRowFieldsOptions): Partial<Record<RegisterColumnId, ReactNode>> {
  const { t } = useTranslation();
  const { draft, errors, change, pick, commit } = form;
  const shared = { isLabelHidden: true, look: 'row' } as const;

  const amountField = (direction: Direction) => (
    <AmountField
      {...shared}
      label={direction === 'payment' ? t('Payment') : t('Deposit')}
      value={draft.direction === direction ? draft.amount : null}
      error={draft.direction === direction ? errors.amount : undefined}
      onChange={amount => {
        if (amount !== null || draft.direction === direction) {
          change({ direction, amount });
        }
      }}
      onCommit={commit}
    />
  );
  return {
    date: (
      <DateField
        {...shared}
        label={t('Date')}
        value={draft.date}
        onChange={date => pick({ date })}
      />
    ),
    account: (
      <AccountPicker
        {...shared}
        label={t('Account')}
        placeholder={t('Account')}
        value={draft.accountId}
        error={errors.account}
        onChange={accountId => pick({ accountId })}
      />
    ),
    payee: (
      <PayeePicker
        {...shared}
        allowsCreate
        label={t('Payee')}
        placeholder={t('Payee')}
        value={draft.payeeId}
        onChange={payeeId => pick({ payeeId })}
      />
    ),
    notes: (
      <TextField
        {...shared}
        label={t('Notes')}
        placeholder={t('Notes')}
        value={draft.notes}
        onChange={notes => change({ notes })}
        onCommit={commit}
      />
    ),
    category:
      categoryKind === 'category' ? (
        <FormCategoryField
          {...shared}
          label={t('Category')}
          placeholder={t('Category')}
          value={draft.categoryId}
          onChange={categoryId => pick({ categoryId })}
          onSplit={form.split}
        />
      ) : (
        <CategoryPlace kind={categoryKind} />
      ),
    payment: amountField('payment'),
    deposit: amountField('deposit'),
    cleared: isLocked ? (
      <ClearedMark state="locked" />
    ) : (
      <ClearedMark
        state={draft.cleared ? 'cleared' : 'uncleared'}
        onPress={() => pick({ cleared: !draft.cleared })}
      />
    ),
  };
}
