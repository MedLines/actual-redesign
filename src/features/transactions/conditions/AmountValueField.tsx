import { useTranslation } from 'react-i18next';

import type { ValueFieldProps } from './valueFieldTypes';

import { AmountField, Inline, Text } from '@/design-system';

const amountOf = (value: unknown) => (typeof value === 'number' ? value : null);

/** The amount of a condition, or the two amounts it lies between. */
export function AmountValueField({
  label,
  condition: { op, value },
  onChange,
  ...input
}: ValueFieldProps) {
  const { t } = useTranslation();
  if (op !== 'isbetween') {
    return (
      <AmountField
        {...input}
        label={label}
        isLabelHidden
        value={amountOf(value)}
        onChange={amount => onChange(amount ?? undefined)}
      />
    );
  }
  const isRange =
    value !== null && typeof value === 'object' && 'num1' in value;
  const from = amountOf(isRange ? value.num1 : null);
  const to = amountOf(isRange ? value.num2 : null);
  return (
    <Inline gap={8} align="start">
      <AmountField
        {...input}
        label={t('From')}
        isLabelHidden
        value={from}
        onChange={num1 => onChange({ num1, num2: to })}
      />
      <Text tone="dim">{t('and')}</Text>
      <AmountField
        label={t('To')}
        isLabelHidden
        value={to}
        onChange={num2 => onChange({ num1: from, num2 })}
      />
    </Inline>
  );
}
