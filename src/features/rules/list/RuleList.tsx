import { useState } from 'react';

import { css } from '@emotion/css';

import { RuleListItem } from './RuleListItem';
import type { RuleGroup } from './useRuleList';

import { Card, CardHeader, ItemList, Text, theme } from '@/design-system';

type RuleListProps = {
  groups: readonly RuleGroup[];
  /** Opens every group, so that a search hides nothing it found. */
  opensAll: boolean;
};

/** Level with the numbers below it. */
const purposeClass = css({ paddingRight: theme.space[8] });

/** The rules on a phone. */
export function RuleList({ groups, opensAll }: RuleListProps) {
  const [showsSchedules, setShowsSchedules] = useState(false);
  return groups.map(({ id, title, purpose, rows }) => {
    const canFold = id === 'schedules' && !opensAll && groups.length > 1;
    const isOpen = !canFold || showsSchedules;
    return (
      <Card key={id} inset="list">
        <CardHeader
          title={title}
          isOpen={canFold ? isOpen : undefined}
          onToggle={
            canFold ? () => setShowsSchedules(!showsSchedules) : undefined
          }
          actions={
            <span className={purposeClass}>
              <Text size="small" weight="medium" tone="soft">
                {purpose}
              </Text>
            </span>
          }
        />
        {isOpen && (
          <ItemList label={title}>
            {rows.map(row => (
              <RuleListItem key={row.rule.id} row={row} />
            ))}
          </ItemList>
        )}
      </Card>
    );
  });
}
