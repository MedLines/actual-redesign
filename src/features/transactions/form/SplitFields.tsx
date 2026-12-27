import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { PayeePicker } from '../pickers/PayeePicker';

import { FormCategoryField } from './FormCategoryField';
import { RemovePartButton } from './RemovePartButton';
import { SplitTotal } from './SplitTotal';
import type { TransactionForm } from './useTransactionForm';

import { AmountField, Stack, TextField, theme } from '@/design-system';

const partClass = css({
  display: 'grid',
  gridTemplateColumns:
    'minmax(0, 1.2fr) minmax(0, 1.1fr) minmax(0, 1.2fr) 95px 32px',
  alignItems: 'center',
  gap: theme.space[8],
});

/** The parts of a split transaction, each on one line. */
export function SplitFields({ form }: { form: TransactionForm }) {
  const { t } = useTranslation();
  const { draft, newPartKey, changePart, pickPart, commit } = form;
  return (
    <Stack gap={8}>
      {draft.parts.map((part, index) => {
        const number = index + 1;
        const isNew = part.key === newPartKey;
        return (
          <div key={part.key} className={partClass}>
            <FormCategoryField
              label={t('Category for part {{number}}', { number })}
              isLabelHidden
              look="row"
              placeholder={t('Category')}
              autoFocus={isNew && part.categoryId === null}
              startsClosed
              value={part.categoryId}
              onChange={categoryId => pickPart(part.key, { categoryId })}
            />
            <PayeePicker
              label={t('Payee for part {{number}}', { number })}
              isLabelHidden
              look="row"
              allowsCreate
              placeholder={t('Same payee')}
              value={part.payeeId}
              onChange={payeeId => pickPart(part.key, { payeeId })}
            />
            <TextField
              label={t('Notes for part {{number}}', { number })}
              isLabelHidden
              look="row"
              placeholder={t('Notes')}
              value={part.notes}
              onChange={notes => changePart(part.key, { notes })}
              onCommit={commit}
            />
            <AmountField
              label={t('Amount for part {{number}}', { number })}
              isLabelHidden
              look="row"
              showsZero
              autoFocus={isNew && part.categoryId !== null}
              value={part.amount}
              onChange={amount => changePart(part.key, { amount })}
              onCommit={commit}
            />
            <RemovePartButton form={form} partKey={part.key} number={number} />
          </div>
        );
      })}
      <SplitTotal form={form} />
    </Stack>
  );
}
