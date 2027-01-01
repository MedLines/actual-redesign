import { useTranslation } from 'react-i18next';

import { AmountValueField } from './AmountValueField';
import { DateValueField } from './DateValueField';
import { NamedValueField } from './NamedValueField';
import { NamedValuesList } from './NamedValuesList';
import type { ValueFieldProps } from './valueFieldTypes';

import type { RuleConditionOp } from '@/data';
import { Select, TextField } from '@/design-system';

const tagComparisons: ReadonlySet<RuleConditionOp> = new Set([
  'hasTags',
  'hasAnyTag',
  'hasNoneOfTags',
]);

/** The value of a condition, in the field that fits what is compared. */
export function ConditionValue(props: ValueFieldProps) {
  const { t } = useTranslation();
  const {
    label,
    condition: { field, op, value },
    onChange,
    ...input
  } = props;

  if (op === 'onBudget' || op === 'offBudget') return null;
  switch (field) {
    case 'amount':
      return <AmountValueField {...props} />;
    case 'date':
      return <DateValueField {...props} />;
    case 'cleared':
    case 'reconciled':
    case 'transfer':
      return (
        <Select
          label={label}
          isLabelHidden
          value={value === false ? 'no' : 'yes'}
          options={[
            { id: 'yes', label: t('Yes') },
            { id: 'no', label: t('No') },
          ]}
          onChange={answer => onChange(answer === 'yes')}
        />
      );
  }
  if ((op === 'oneOf' || op === 'notOneOf') && field !== 'imported_payee') {
    return <NamedValuesList {...props} />;
  }
  const isPicked = (op === 'is' || op === 'isNot') && field !== 'notes';
  if (isPicked && field !== 'imported_payee') {
    return <NamedValueField {...props} />;
  }
  const isList = op === 'oneOf' || op === 'notOneOf';
  const text = Array.isArray(value) ? value.join(', ') : value;
  return (
    <TextField
      {...input}
      label={label}
      isLabelHidden
      placeholder={tagComparisons.has(op) ? t('#holiday') : label}
      value={typeof text === 'string' ? text : ''}
      onChange={typed =>
        onChange(isList ? typed.split(',').map(part => part.trim()) : typed)
      }
    />
  );
}
