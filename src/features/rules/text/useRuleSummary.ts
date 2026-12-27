import { useTranslation } from 'react-i18next';

import { splitIndexOf } from '../ruleParts';

import { type ActionText, useActionText } from './useActionText';

import type { RuleAction, RuleCondition } from '@/data';
import { useConditionText } from '@/features/transactions';

export type RuleSummary = {
  /** What it does, `Groceries` or `Split into Groceries and Household`. */
  result: ActionText;
  /** Everything it says, to search in. */
  searchText: string;
};

type RuleText = {
  conditions: readonly RuleCondition[];
  actions: readonly RuleAction[];
};

/** Writes a rule in words. */
export function useRuleSummary(): (rule: RuleText) => RuleSummary {
  const { t, i18n } = useTranslation();
  const conditionText = useConditionText();
  const actionText = useActionText();

  const resultOf = (actions: readonly RuleAction[]): ActionText => {
    const list = new Intl.ListFormat(i18n.language);
    const whole = actions
      .filter(action => splitIndexOf(action) === 0)
      .map(actionText);
    const parts = actions
      .filter(
        action => splitIndexOf(action) > 0 && action.op !== 'set-split-amount',
      )
      .map(action => actionText(action).text);
    const isSplit = actions.some(action => splitIndexOf(action) > 0);
    if (isSplit) {
      whole.unshift({
        hue: 'gray',
        icon: 'split',
        text:
          parts.length > 0
            ? t('Split into {{parts}}', { parts: list.format(new Set(parts)) })
            : t('Split it'),
      });
    }
    return {
      hue: whole[0]?.hue ?? 'gray',
      icon: whole[0]?.icon,
      text: whole.map(({ text }) => text).join(', '),
    };
  };

  return ({ conditions, actions }) => {
    const result = resultOf(actions);
    const sentences = conditions.map(condition => {
      const { field, comparison, value } = conditionText(condition);
      return `${field} ${comparison} ${value}`;
    });
    return {
      result,
      searchText: [...sentences, result.text].join(' ').toLowerCase(),
    };
  };
}
