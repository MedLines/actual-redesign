import { useTranslation } from 'react-i18next';

import type { TagWithTotals } from './useTagTotals';

import { Card, ItemList, ListItem, Tag } from '@/design-system';
import { PaidAmount, tagHue } from '@/features/shared';

type TagListProps = {
  tags: readonly TagWithTotals[];
  onOpen: (id: string) => void;
};

/** The tags on a phone. */
export function TagList({ tags, onOpen }: TagListProps) {
  const { t } = useTranslation();
  const usageOf = ({ count }: TagWithTotals) =>
    count === 0
      ? t('Not used yet')
      : t('{{count}} transactions', {
          count,
          defaultValue_one: '{{count}} transaction',
        });
  return (
    <Card inset="rows">
      <ItemList label={t('Tags')}>
        {tags.map(tag => (
          <ListItem
            key={tag.id}
            name={<Tag name={tag.tag} hue={tagHue(tag)} />}
            detail={tag.description ?? usageOf(tag)}
            state={tag.count > 0 && <PaidAmount value={tag.total} />}
            isDimmed={tag.hidden}
            onPress={() => onOpen(tag.id)}
          />
        ))}
      </ItemList>
    </Card>
  );
}
