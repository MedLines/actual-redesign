import { useTranslation } from 'react-i18next';

import type { ActionDraft } from './ruleDraft';

import { usePayees, useSchedules } from '@/data';
import {
  AmountField,
  DateField,
  Select,
  Text,
  TextField,
} from '@/design-system';
import {
  AccountPicker,
  CategoryPicker,
  PayeePicker,
} from '@/features/transactions';

type ActionValueProps = {
  action: ActionDraft;
  error?: string;
  onChange: (action: ActionDraft) => void;
};

/** What an action sets, in the field that fits it. */
export function ActionValue({ action, error, onChange }: ActionValueProps) {
  const { t } = useTranslation();
  const { data: schedules = [] } = useSchedules();
  const { data: payees = [] } = usePayees();
  const { kind, value } = action;
  const text = typeof value === 'string' ? value : '';
  const id = typeof value === 'string' ? value : null;
  const field = { isLabelHidden: true, error };
  const change = (next: ActionDraft['value']) =>
    onChange({ ...action, value: next });

  switch (kind) {
    case 'category':
      return (
        <CategoryPicker
          {...field}
          label={t('Category')}
          placeholder={t('Choose a category')}
          value={id}
          onChange={change}
        />
      );
    case 'payee':
      return (
        <PayeePicker
          {...field}
          label={t('Payee')}
          placeholder={t('Choose a payee')}
          allowsCreate
          value={id}
          onChange={change}
        />
      );
    case 'account':
      return (
        <AccountPicker
          {...field}
          label={t('Account')}
          placeholder={t('Choose an account')}
          value={id}
          onChange={change}
        />
      );
    case 'date':
      return (
        <DateField {...field} label={t('Date')} value={id} onChange={change} />
      );
    case 'amount':
      return (
        <AmountField
          {...field}
          label={t('Amount')}
          value={typeof value === 'number' ? value : null}
          onChange={change}
        />
      );
    case 'cleared':
      return (
        <Select
          {...field}
          label={t('Cleared')}
          value={value === false ? 'no' : 'yes'}
          options={[
            { id: 'yes', label: t('yes') },
            { id: 'no', label: t('no') },
          ]}
          onChange={choice => change(choice === 'yes')}
        />
      );
    case 'link-schedule': {
      const schedule = schedules.find(item => item.id === value);
      const payee = payees.find(item => item.id === schedule?.payee);
      return (
        <Text tone="mid" wrap="truncate">
          {schedule?.name ?? payee?.name}
        </Text>
      );
    }
    case 'delete-transaction':
    case 'split':
      return null;
    default:
      return (
        <TextField
          {...field}
          label={t('Text')}
          value={text}
          onChange={change}
        />
      );
  }
}
