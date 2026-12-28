import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Amount } from '../primitives/Amount';
import { PlainButton } from '../primitives/PlainButton';
import { Text } from '../primitives/Text';
import { media, theme } from '../theme';

const { color, corner, space } = theme;

export type PickGridItem = {
  id: string;
  /** A `CategoryIcon`. */
  picture: ReactNode;
  name: string;
  /** Whole cents, what there is now. */
  amount?: number;
};

type PickGridProps = {
  label: string;
  items: readonly PickGridItem[];
  onPick: (id: string) => void;
};

const gridClass = css({
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(0, 1fr)',
  columnGap: space[12],
  margin: `0 -${space[8]}`,
});
const itemClass = css({
  display: 'flex',
  minHeight: space[40],
  padding: `0 ${space[8]}`,
  borderRadius: corner.row,
  [media.hover]: { '&:hover': { background: color.rowHover } },
  [media.phone]: { minHeight: '52px' },
});
const wordsClass = css({
  display: 'flex',
  flex: 1,
  alignItems: 'baseline',
  justifyContent: 'space-between',
  gap: space[8],
  minWidth: 0,
  // Two columns on a phone leave no room beside the name.
  [media.phone]: { display: 'grid', justifyItems: 'start', gap: 0 },
});

/** Picks one of many by its picture, in two columns: the category to move money to. Inside a field use `Autocomplete`. */
export function PickGrid({ label, items, onPick }: PickGridProps) {
  return (
    <ul
      aria-label={label}
      className={gridClass}
      style={{
        gridTemplateRows: `repeat(${Math.ceil(items.length / 2)}, auto)`,
      }}
    >
      {items.map(item => (
        <li key={item.id} className={itemClass}>
          <PlainButton isFullWidth onPress={() => onPick(item.id)}>
            {item.picture}
            <span className={wordsClass}>
              <Text wrap="truncate">{item.name}</Text>
              {item.amount !== undefined && (
                <Amount
                  value={item.amount}
                  size="small"
                  tone={item.amount < 0 ? 'negative' : 'dim'}
                  weight="regular"
                />
              )}
            </span>
          </PlainButton>
        </li>
      ))}
    </ul>
  );
}
