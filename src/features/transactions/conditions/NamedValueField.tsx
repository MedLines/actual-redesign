import { useTranslation } from 'react-i18next';

import { useValueOptions } from './useValueOptions';
import type { ValueFieldProps } from './valueFieldTypes';

import { Autocomplete } from '@/design-system';

const NOTHING = 'nothing';

/** Picks the payee, account, category or group a condition is about, or none. */
export function NamedValueField({
  label,
  condition: { field, value },
  onChange,
  ...input
}: ValueFieldProps) {
  const { t } = useTranslation();
  const groups = useValueOptions(field);
  const canBeEmpty = field !== 'account' && field !== 'saved';
  const nothing = {
    label: '',
    options: [{ id: NOTHING, label: t('Nothing') }],
  };
  const chosenId = typeof value === 'string' ? value : null;
  return (
    <Autocomplete
      {...input}
      label={label}
      isLabelHidden
      placeholder={label}
      value={value === null ? NOTHING : chosenId}
      groups={canBeEmpty ? [...groups, nothing] : groups}
      onChange={id => onChange(id === NOTHING ? null : (id ?? undefined))}
    />
  );
}
