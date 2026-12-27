import { useTranslation } from 'react-i18next';

import { PayeePicker } from '../pickers/PayeePicker';

import { FormCategoryField } from './FormCategoryField';
import { RemovePartButton } from './RemovePartButton';
import { SplitTotal } from './SplitTotal';
import type { TransactionForm } from './useTransactionForm';

import {
  AmountField,
  FieldRows,
  Heading,
  Inline,
  Stack,
  TextField,
} from '@/design-system';

/** The parts of a split transaction, each on a card. */
export function PhoneSplitFields({ form }: { form: TransactionForm }) {
  const { t } = useTranslation();
  const { draft, newPartKey, changePart, pickPart, commit } = form;
  return (
    <>
      {draft.parts.map((part, index) => {
        const number = index + 1;
        const isNew = part.key === newPartKey;
        return (
          <Stack key={part.key} gap={4}>
            <Inline justify="between">
              <Heading level={3} look="label">
                {t('Part {{number}}', { number })}
              </Heading>
              <RemovePartButton
                form={form}
                partKey={part.key}
                number={number}
              />
            </Inline>
            <FieldRows>
              <AmountField
                label={t('Amount')}
                autoFocus={isNew && part.categoryId !== null}
                value={part.amount}
                onChange={amount => changePart(part.key, { amount })}
                onCommit={commit}
              />
              <FormCategoryField
                label={t('Category')}
                placeholder={t('No category')}
                autoFocus={isNew && part.categoryId === null}
                value={part.categoryId}
                onChange={categoryId => pickPart(part.key, { categoryId })}
              />
              <PayeePicker
                allowsCreate
                label={t('Payee')}
                placeholder={t('Same payee')}
                value={part.payeeId}
                onChange={payeeId => pickPart(part.key, { payeeId })}
              />
              <TextField
                label={t('Notes')}
                placeholder={t('Add a note')}
                value={part.notes}
                onChange={notes => changePart(part.key, { notes })}
                onCommit={commit}
              />
            </FieldRows>
          </Stack>
        );
      })}
      <SplitTotal form={form} />
    </>
  );
}
