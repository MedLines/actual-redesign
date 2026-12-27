import { useTranslation } from 'react-i18next';

import { type ConditionDraft, fieldIdOf } from './conditionFields';
import { useConditionNames } from './useConditionNames';
import { useValueNames } from './useValueNames';

import { useDates } from '@/data';
import { useFormat } from '@/design-system';
import { useDayText } from '@/features/shared';

export type ConditionText = {
  /** `Payee` */
  field: string;
  /** `is one of` */
  comparison: string;
  /** `Lidl, Aldi`. Empty when the comparison says it all, as in "is on budget". */
  value: string;
};

const MONTH = /^\d{4}-\d{2}$/;
const YEAR = /^\d{4}$/;

/** Writes a condition in words, with names in the place of ids. */
export function useConditionText(): (
  condition: ConditionDraft,
) => ConditionText {
  const { t } = useTranslation();
  const { formatAmount } = useFormat();
  const { format } = useDates();
  const dayText = useDayText();
  const { fieldName, comparisonName } = useConditionNames();
  const nameOf = useValueNames();

  const dateText = (date: string) => {
    if (YEAR.test(date)) return date;
    if (MONTH.test(date)) return format(`${date}-01`, 'MMMM yyyy');
    return dayText(date);
  };

  const oneText = (
    { field, op }: ConditionDraft,
    value: string | number | null,
  ): string => {
    if (value === null || value === '') return t('nothing');
    if (typeof value === 'number') return formatAmount(value);
    if (field === 'date') return dateText(value);
    const isText =
      op === 'contains' || op === 'doesNotContain' || op === 'matches';
    return isText ? value : (nameOf(field, value) ?? value);
  };

  const valueText = (condition: ConditionDraft): string => {
    const { op, value } = condition;
    if (op === 'onBudget' || op === 'offBudget') return '';
    if (value === undefined) return t('nothing');
    if (typeof value === 'boolean') return value ? t('yes') : t('no');
    if (Array.isArray(value)) {
      return value.map(item => oneText(condition, item)).join(', ');
    }
    if (value === null || typeof value !== 'object') {
      return oneText(condition, value);
    }
    if (!('num1' in value)) return t('a repeating date');
    return t('{{from}} and {{to}}', {
      from: oneText(condition, value.num1),
      to: oneText(condition, value.num2),
    });
  };

  return condition => ({
    field: fieldName(fieldIdOf(condition)),
    comparison: comparisonName(condition.op, condition.field),
    value: valueText(condition),
  });
}
