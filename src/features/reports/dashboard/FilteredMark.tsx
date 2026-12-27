import { useTranslation } from 'react-i18next';

import type { RuleCondition } from '@/data';
import { Icon, Inline, Text, TextLink, Tooltip } from '@/design-system';
import { useConditionText } from '@/features/transactions';

type FilteredMarkProps = {
  conditions: readonly RuleCondition[];
  /** The report of the card, where the filters can be changed. */
  href: string;
};

/** Says that a card does not count everything, and what it counts. */
export function FilteredMark({ conditions, href }: FilteredMarkProps) {
  const { t } = useTranslation();
  const textOf = useConditionText();
  if (conditions.length === 0) return null;
  const told = conditions
    .map(condition => {
      const { field, comparison, value } = textOf(condition);
      return `${field} ${comparison} ${value}`.trim();
    })
    .join(', ');
  return (
    <Tooltip text={told}>
      <TextLink look="plain" size="small" href={href}>
        <Inline as="span" gap={4}>
          <Icon name="filter" size={14} />
          <Text size="small" tone="soft">
            {t('Filtered')}
          </Text>
        </Inline>
      </TextLink>
    </Tooltip>
  );
}
