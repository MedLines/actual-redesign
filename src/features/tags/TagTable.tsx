import { useTranslation } from 'react-i18next';

import type { TagWithTotals } from './useTagTotals';

import {
  Card,
  CategoryBar,
  Table,
  type TableColumn,
  TableHeader,
  TableRow,
  Tag,
  Text,
} from '@/design-system';
import { PaidAmount, tagHue } from '@/features/shared';

type TagTableProps = {
  tags: readonly TagWithTotals[];
  currentId: string | undefined;
  onOpen: (id: string) => void;
};

export function TagTable({ tags, currentId, onOpen }: TagTableProps) {
  const { t } = useTranslation();
  const columns: TableColumn[] = [
    { id: 'tag', label: t('Tag'), width: 'label' },
    { id: 'description', label: '', width: 'text' },
    { id: 'bar', label: '', width: 'bar' },
    { id: 'count', label: t('Transactions'), width: 'amount', align: 'end' },
    { id: 'total', label: t('Total'), width: 'amount', align: 'end' },
  ];
  return (
    <Table label={t('Tags')} columns={columns}>
      <TableHeader title={t('Tag')} />
      <Card inset="rows" isStretched>
        {tags.map(tag => {
          const hue = tagHue(tag);
          return (
            <TableRow
              key={tag.id}
              isCurrent={tag.id === currentId}
              isDimmed={tag.hidden}
              cells={{
                tag: (
                  <Tag
                    name={tag.tag}
                    hue={hue}
                    onPress={() => onOpen(tag.id)}
                  />
                ),
                description: (
                  <Text size="small" tone="soft">
                    {tag.description}
                  </Text>
                ),
                bar: tag.count > 0 && (
                  <CategoryBar hue={hue} share={tag.share} rest="none" />
                ),
                count: tag.count > 0 && (
                  <Text size="small" tone="soft">
                    {tag.count}
                  </Text>
                ),
                total: tag.count > 0 && <PaidAmount value={tag.total} />,
              }}
            />
          );
        })}
      </Card>
    </Table>
  );
}
