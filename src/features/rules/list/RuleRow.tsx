import { RuleSentence } from '../text/RuleSentence';
import { useRuleSummary } from '../text/useRuleSummary';

import { RuleMenu } from './RuleMenu';
import { useRuleRowActions } from './useRuleRowActions';
import type { RuleRowData } from './useRuleRows';

import { useIsReadOnly } from '@/data';
import {
  CategoryBar,
  CategoryIcon,
  Icon,
  Inline,
  PlainButton,
  TableRow,
  Text,
} from '@/design-system';

type RuleRowProps = {
  row: RuleRowData;
  highestCount: number;
};

export function RuleRow({ row, highestCount }: RuleRowProps) {
  const isReadOnly = useIsReadOnly();
  const { edit } = useRuleRowActions(row);
  const { result } = useRuleSummary()(row.rule);
  const { hue, icon, text } = result;
  const sentence = (
    <Text tone="mid" wrap={isReadOnly ? 'normal' : undefined}>
      <RuleSentence rule={row.rule} />
    </Text>
  );
  return (
    <TableRow
      cells={{
        when: isReadOnly ? (
          sentence
        ) : (
          <PlainButton onPress={edit}>{sentence}</PlainButton>
        ),
        arrow: <Icon name="arrow-right" size={14} />,
        result: (
          <Inline gap={8}>
            <CategoryIcon hue={hue} icon={icon} name={text} />
            <Text>{text}</Text>
          </Inline>
        ),
        bar: row.count > 0 && (
          <CategoryBar hue={hue} share={row.count / highestCount} rest="none" />
        ),
        count: row.count > 0 && <Text>{row.count}</Text>,
        menu: <RuleMenu row={row} name={text} />,
      }}
    />
  );
}
