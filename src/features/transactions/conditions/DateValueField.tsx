import { useTranslation } from 'react-i18next';

import type { ValueFieldProps } from './valueFieldTypes';

import {
  DateField,
  Inline,
  MonthField,
  Text,
  TextField,
} from '@/design-system';

const MONTH = /^\d{4}-\d{2}$/;
const YEAR = /^\d{4}$/;
const dayOf = (value: unknown) => (typeof value === 'string' ? value : null);

/** The date of a condition, the two dates it lies between, or a month or year it already has. */
export function DateValueField({
  label,
  condition: { op, value },
  error,
  onChange,
}: ValueFieldProps) {
  const { t } = useTranslation();
  const field = { label, isLabelHidden: true, error };

  if (op === 'isbetween') {
    const isRange =
      value !== null && typeof value === 'object' && 'num1' in value;
    const from = dayOf(isRange ? value.num1 : null);
    const to = dayOf(isRange ? value.num2 : null);
    return (
      <Inline gap={8} align="start">
        <DateField
          {...field}
          label={t('From')}
          value={from}
          onChange={num1 => onChange({ num1, num2: to })}
        />
        <Text tone="dim">{t('and')}</Text>
        <DateField
          label={t('To')}
          isLabelHidden
          value={to}
          onChange={num2 => onChange({ num1: from, num2 })}
        />
      </Inline>
    );
  }
  if (value !== null && typeof value === 'object') {
    return (
      <TextField
        {...field}
        value={t('a repeating date')}
        isDisabled
        onChange={() => undefined}
      />
    );
  }
  if (typeof value === 'string' && MONTH.test(value)) {
    return <MonthField {...field} value={value} onChange={onChange} />;
  }
  if (typeof value === 'string' && YEAR.test(value)) {
    return <TextField {...field} value={value} onChange={onChange} />;
  }
  return <DateField {...field} value={dayOf(value)} onChange={onChange} />;
}
