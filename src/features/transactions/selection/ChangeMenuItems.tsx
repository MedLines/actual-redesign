import { useTranslation } from 'react-i18next';

import {
  type ChangeableField,
  changeableFields,
  fieldKeys,
} from './changeableFields';

import { MenuItem } from '@/design-system';

export function ChangeMenuItems({
  onPick,
}: {
  onPick: (field: ChangeableField) => void;
}) {
  const { t } = useTranslation();
  const names: Record<ChangeableField, string> = {
    date: t('Date'),
    account: t('Account'),
    payee: t('Payee'),
    notes: t('Notes'),
    category: t('Category'),
    amount: t('Amount'),
  };
  return changeableFields.map(field => (
    <MenuItem
      key={field}
      keys={fieldKeys[field].toUpperCase()}
      onPress={() => onPick(field)}
    >
      {names[field]}
    </MenuItem>
  ));
}
