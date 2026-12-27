import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AccountPicker } from '../pickers/AccountPicker';
import { PayeePicker } from '../pickers/PayeePicker';
import { useTransactionNames } from '../shared/useTransactionNames';

import { FormCategoryField } from './FormCategoryField';
import { useNoCategoryWords } from './useNoCategoryWords';
import type { TransactionForm } from './useTransactionForm';

import { Checkbox, DateField, Field, Switch, TextField } from '@/design-system';

/** The fields of a transaction besides its amount, in the order people fill them in. */
export function useTransactionFields(
  form: TransactionForm,
  { isLocked, isPhone }: { isLocked: boolean; isPhone: boolean },
): Record<
  'payee' | 'category' | 'account' | 'date' | 'notes' | 'cleared',
  ReactNode
> {
  const { t } = useTranslation();
  const { categoryKind } = useTransactionNames();
  const noCategoryWords = useNoCategoryWords();
  const { draft, errors, change, pick, commit } = form;
  const kind = categoryKind({
    account: draft.accountId ?? '',
    payee: draft.payeeId,
    is_parent: draft.parts.length > 0,
  });
  return {
    payee: (
      <PayeePicker
        allowsCreate
        label={t('Payee')}
        placeholder={
          draft.direction === 'payment'
            ? t('Who did you pay?')
            : t('Who paid you?')
        }
        value={draft.payeeId}
        onChange={payeeId => pick({ payeeId })}
      />
    ),
    category:
      kind === 'category' ? (
        <FormCategoryField
          label={t('Category')}
          placeholder={t('No category')}
          value={draft.categoryId}
          onChange={categoryId => pick({ categoryId })}
        />
      ) : (
        <TextField
          label={t('Category')}
          value={noCategoryWords[kind]}
          isDisabled
          onChange={() => undefined}
        />
      ),
    account: (
      <AccountPicker
        label={t('Account')}
        placeholder={t('Choose an account')}
        value={draft.accountId}
        error={errors.account}
        onChange={accountId => pick({ accountId })}
      />
    ),
    date: (
      <DateField
        label={t('Date')}
        value={draft.date}
        onChange={date => pick({ date })}
      />
    ),
    notes: (
      <TextField
        label={t('Notes')}
        placeholder={t('Add a note')}
        value={draft.notes}
        onChange={notes => change({ notes })}
        onCommit={commit}
      />
    ),
    cleared: !isPhone ? (
      <Checkbox
        isSelected={draft.cleared}
        isDisabled={isLocked}
        onChange={cleared => pick({ cleared })}
      >
        {t('Cleared')}
      </Checkbox>
    ) : (
      <Field label={t('Cleared')}>
        <Switch
          label={t('Cleared')}
          isSelected={draft.cleared}
          isDisabled={isLocked}
          onChange={cleared => pick({ cleared })}
        />
      </Field>
    ),
  };
}
