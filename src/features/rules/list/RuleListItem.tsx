import { RuleSentence } from '../text/RuleSentence';
import { useRuleSummary } from '../text/useRuleSummary';

import { RuleMenu } from './RuleMenu';
import { useRuleRowActions } from './useRuleRowActions';
import type { RuleRowData } from './useRuleRows';

import { CategoryIcon, ListItem, Text } from '@/design-system';

export function RuleListItem({ row }: { row: RuleRowData }) {
  const { edit } = useRuleRowActions(row);
  const { hue, icon, text } = useRuleSummary()(row.rule).result;
  return (
    <ListItem
      picture={<CategoryIcon hue={hue} icon={icon} name={text} size={30} />}
      name={text}
      detail={<RuleSentence rule={row.rule} />}
      state={row.count > 0 && <Text tone="soft">{row.count}</Text>}
      end={<RuleMenu row={row} name={text} />}
      onPress={edit}
    />
  );
}
