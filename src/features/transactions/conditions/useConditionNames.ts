import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type { ConditionFieldId } from './conditionFields';

import type { RuleConditionField, RuleConditionOp } from '@/data';

/** The words for fields and comparisons. */
export function useConditionNames() {
  const { t } = useTranslation();

  const fieldName = useCallback(
    (fieldId: ConditionFieldId): string =>
      ({
        date: t('Date'),
        payee: t('Payee'),
        imported_payee: t('Bank text'),
        category: t('Category'),
        category_group: t('Category group'),
        account: t('Account'),
        account_group: t('Account group'),
        notes: t('Notes'),
        amount: t('Amount'),
        'amount-inflow': t('Money in'),
        'amount-outflow': t('Money out'),
        transfer: t('Transfer'),
        cleared: t('Cleared'),
        reconciled: t('Reconciled'),
        saved: t('Saved filter'),
      })[fieldId],
    [t],
  );

  const comparisonName = useCallback(
    (op: RuleConditionOp, field: RuleConditionField): string => {
      const isDate = field === 'date';
      return {
        is: t('is'),
        isNot: t('is not'),
        oneOf: t('is one of'),
        notOneOf: t('is not one of'),
        contains: t('contains'),
        doesNotContain: t('does not contain'),
        matches: t('matches'),
        hasTags: t('has tags'),
        hasAnyTag: t('has any tag'),
        hasNoneOfTags: t('has none of'),
        onBudget: t('is on budget'),
        offBudget: t('is off budget'),
        isapprox: t('is about'),
        isbetween: t('is between'),
        gt: isDate ? t('is after') : t('is more than'),
        gte: isDate ? t('is on or after') : t('is at least'),
        lt: isDate ? t('is before') : t('is less than'),
        lte: isDate ? t('is on or before') : t('is at most'),
      }[op];
    },
    [t],
  );

  return { fieldName, comparisonName };
}
