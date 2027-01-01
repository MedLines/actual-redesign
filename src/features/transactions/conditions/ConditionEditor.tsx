import { useTranslation } from 'react-i18next';

import { css } from '@emotion/css';

import { changeComparison } from './changeComparison';
import {
  comparisonsFor,
  type ConditionDraft,
  type ConditionFieldId,
  fieldIdOf,
  newCondition,
  ruleFields,
} from './conditionFields';
import { ConditionValue } from './ConditionValue';
import { useConditionNames } from './useConditionNames';

import { useIsFromActual } from '@/data';
import { media, Select, theme } from '@/design-system';

type ConditionEditorProps = {
  condition: ConditionDraft;
  onChange: (condition: ConditionDraft) => void;
  error?: string;
  /** The fields to pick from. Those of a rule unless given. */
  fields?: readonly ConditionFieldId[];
};

const rowClass = css({
  display: 'grid',
  gridTemplateColumns: '3fr 3.6fr 4.4fr',
  alignItems: 'start',
  gap: theme.space[8],
  '& > *': { minWidth: 0 },
  '&[data-wide-value] > :last-child': { gridColumn: '1 / -1' },
  [media.phone]: {
    gridTemplateColumns: '1fr 1fr',
    '& > :last-child': { gridColumn: '1 / -1' },
  },
});

const isWideValue = ({ op, field }: ConditionDraft) =>
  op === 'isbetween' ||
  ((op === 'oneOf' || op === 'notOneOf') && field !== 'imported_payee');

/** One condition on a line: what is compared, how, and with what. */
export function ConditionEditor({
  condition,
  onChange,
  error,
  fields = ruleFields,
}: ConditionEditorProps) {
  const { t } = useTranslation();
  const { fieldName, comparisonName } = useConditionNames();
  const fieldId = fieldIdOf(condition);
  const isFromActual = useIsFromActual();
  // Actual 26.12 refuses a rule with this one. Its filters do take it.
  const comparisons = comparisonsFor(condition.field).filter(
    op => op !== 'hasNoneOfTags' || op === condition.op || !isFromActual,
  );
  const offered = fields.includes(fieldId) ? fields : [...fields, fieldId];
  const pickField = (id: ConditionFieldId) => {
    const next = newCondition(id);
    const staysAmount = next.field === 'amount' && condition.field === 'amount';
    onChange(staysAmount ? { ...condition, options: next.options } : next);
  };
  return (
    <div
      className={rowClass}
      data-wide-value={isWideValue(condition) || undefined}
    >
      <Select
        label={t('Field')}
        isLabelHidden
        value={fieldId}
        options={offered.map(id => ({ id, label: fieldName(id) }))}
        onChange={pickField}
      />
      <Select
        label={t('Comparison')}
        isLabelHidden
        value={condition.op}
        options={comparisons.map(op => ({
          id: op,
          label: comparisonName(op, condition.field),
        }))}
        onChange={op => onChange(changeComparison(condition, op))}
      />
      <ConditionValue
        label={fieldName(fieldId)}
        condition={condition}
        error={error}
        onChange={value => onChange({ ...condition, value })}
      />
    </div>
  );
}
