import { useTranslation } from 'react-i18next';

import type { Direction } from '../form/transactionDraft';
import { AccountPicker } from '../pickers/AccountPicker';
import { CategoryPicker } from '../pickers/CategoryPicker';
import { PayeePicker } from '../pickers/PayeePicker';

import type { BulkValue, NotesMode } from './bulkChange';

import {
  AmountField,
  DateField,
  Segmented,
  Stack,
  TextField,
} from '@/design-system';

type BulkValueFieldProps = {
  change: BulkValue;
  direction: Direction;
  /** Off for one transaction, where the notes are there to be changed. */
  hasNotesMode: boolean;
  error?: string;
  onChange: (change: BulkValue) => void;
  onDirectionChange: (direction: Direction) => void;
};

/** The field for the new value. */
export function BulkValueField({
  change,
  direction,
  hasNotesMode,
  error,
  onChange,
  onDirectionChange,
}: BulkValueFieldProps) {
  const { t } = useTranslation();
  switch (change.field) {
    case 'date':
      return (
        <DateField
          label={t('Date')}
          value={change.value}
          error={error}
          onChange={value => onChange({ ...change, value })}
        />
      );
    case 'account':
      return (
        <AccountPicker
          autoFocus
          label={t('Account')}
          value={change.value}
          error={error}
          onChange={value => onChange({ ...change, value })}
        />
      );
    case 'payee':
      return (
        <PayeePicker
          autoFocus
          allowsCreate
          label={t('Payee')}
          value={change.value}
          error={error}
          onChange={value => onChange({ ...change, value })}
        />
      );
    case 'category':
      return (
        <CategoryPicker
          autoFocus
          label={t('Category')}
          value={change.value}
          error={error}
          onChange={value => onChange({ ...change, value })}
        />
      );
    case 'notes':
      return (
        <Stack gap={12}>
          {hasNotesMode && (
            <Segmented<NotesMode>
              label={t('What to do with the notes')}
              isFullWidth
              value={change.mode}
              choices={[
                { id: 'replace', label: t('Replace') },
                { id: 'before', label: t('Add before') },
                { id: 'after', label: t('Add after') },
              ]}
              onChange={mode => onChange({ ...change, mode })}
            />
          )}
          <TextField
            autoFocus
            label={t('Notes')}
            value={change.value}
            onChange={value => onChange({ ...change, value })}
          />
        </Stack>
      );
    default:
      return (
        <Stack gap={12} align="center">
          <Segmented<Direction>
            label={t('Direction')}
            value={direction}
            choices={[
              { id: 'payment', label: t('Payment') },
              { id: 'deposit', label: t('Deposit') },
            ]}
            onChange={onDirectionChange}
          />
          <AmountField
            autoFocus
            look="large"
            label={t('Amount')}
            value={change.value}
            error={error}
            onChange={value => onChange({ ...change, value })}
          />
        </Stack>
      );
  }
}
