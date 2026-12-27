import { css } from '@emotion/css';

import type { ExpenseCategoryMonth } from '@/data';
import {
  Amount,
  CategoryBar,
  CategoryIcon,
  Text,
  theme,
} from '@/design-system';
import { shareLeft } from '@/features/budget';
import { useCategoryPicture } from '@/features/shared';

const rowClass = css({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) 29% minmax(56px, auto)',
  alignItems: 'center',
  gap: theme.space[8],
  '& > :last-child': { justifySelf: 'end' },
});

export function PreviewCategory({
  category,
  isPlanned,
}: {
  category: ExpenseCategoryMonth;
  /** Whether anything is budgeted, so that something can be overspent. */
  isPlanned: boolean;
}) {
  const { id, name, balance } = category;
  const { hue, icon } = useCategoryPicture()(id);
  return (
    <div className={rowClass}>
      <CategoryIcon hue={hue} icon={icon} name={name} size={26} />
      <Text tone="mid" wrap="truncate">
        {name}
      </Text>
      <CategoryBar hue={hue} share={shareLeft(category, isPlanned)} />
      <Amount value={balance} fraction="hide" />
    </div>
  );
}
