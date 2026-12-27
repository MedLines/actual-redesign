import { Fragment } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { Rule } from '@/data';
import { Text } from '@/design-system';
import { useConditionText } from '@/features/transactions';

type RuleSentenceProps = {
  rule: Pick<Rule, 'conditions' | 'conditionsOp'>;
};

/** `Amount` in the middle of a sentence. */
function continued(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** The conditions of a rule as one sentence, `Payee is Lidl`. */
export function RuleSentence({ rule }: RuleSentenceProps) {
  const { t } = useTranslation();
  const conditionText = useConditionText();
  return rule.conditions.map((condition, index) => {
    const { field, comparison, value } = conditionText(condition);
    return (
      <Fragment key={`${field}-${comparison}-${value}`}>
        {index > 0 && (rule.conditionsOp === 'and' ? t(' and ') : t(' or '))}
        <Trans
          i18nKey="{{field}} {{comparison}} <strong>{{value}}</strong>"
          values={{
            field: index > 0 ? continued(field) : field,
            comparison,
            value,
          }}
          components={{
            strong: (
              <Text weight="medium" tone="ink" wrap="none">
                {value}
              </Text>
            ),
          }}
        />
      </Fragment>
    );
  });
}
