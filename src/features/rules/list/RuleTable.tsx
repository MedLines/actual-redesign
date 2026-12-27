import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { RuleRow } from './RuleRow';
import type { RuleGroup } from './useRuleList';

import {
  Card,
  Inline,
  Table,
  type TableColumn,
  TableGroupHeader,
  TableHeader,
  Text,
} from '@/design-system';

type RuleTableProps = {
  groups: readonly RuleGroup[];
  highestCount: number;
  /** Opens every group, so that a search hides nothing it found. */
  opensAll: boolean;
};

export function RuleTable({ groups, highestCount, opensAll }: RuleTableProps) {
  const { t } = useTranslation();
  const [showsSchedules, setShowsSchedules] = useState(false);
  const columns: TableColumn[] = [
    { id: 'when', label: t('When'), width: 'wide' },
    { id: 'arrow', label: '', width: 'menu' },
    { id: 'result', label: t('Do this'), width: 'wide' },
    { id: 'bar', label: '', width: 'number' },
    { id: 'count', label: t('Used'), width: 'tiny', align: 'end' },
    { id: 'menu', label: '', width: 'menu' },
  ];
  return (
    <Table label={t('Rules')} columns={columns}>
      <TableHeader />
      {groups.map(({ id, title, purpose, rows }) => {
        const canFold = id === 'schedules' && !opensAll && groups.length > 1;
        const isOpen = !canFold || showsSchedules;
        return (
          <Card
            key={id}
            inset="list"
            // A folded one is only its header.
            isStretched={isOpen && id === groups.at(-1)?.id}
          >
            <TableGroupHeader
              title={title}
              isOpen={canFold ? isOpen : undefined}
              onToggle={
                canFold ? () => setShowsSchedules(!showsSchedules) : undefined
              }
              cells={{
                count: (
                  <Inline justify="end">
                    <Text size="small" weight="medium" tone="soft" wrap="none">
                      {purpose}
                    </Text>
                  </Inline>
                ),
              }}
            />
            {isOpen &&
              rows.map(row => (
                <RuleRow
                  key={row.rule.id}
                  row={row}
                  highestCount={highestCount}
                />
              ))}
          </Card>
        );
      })}
    </Table>
  );
}
