import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { Card } from '../primitives/Card';
import { media, theme } from '../theme';

type ItemListProps = {
  /** What the items are, for screen readers. */
  label: string;
  /** Above the list, such as a day. */
  title?: ReactNode;
  /** Puts the items on a card of their own, below the title. */
  isCard?: boolean;
  /** Lines between large items, from the start of their names. For a few things to choose from, with pictures of 40. */
  hasLines?: boolean;
  /** `ListItem`s. */
  children: ReactNode;
};

const titleClass = css({
  margin: `0 ${theme.space[20]} ${theme.space[8]}`,
  [media.phone]: { marginInline: theme.space[4] },
  color: theme.color.inkDim,
  fontSize: theme.text.body,
  fontWeight: theme.weight.medium,
});

// Set by a dialog.
const listClass = css({ marginInline: 'var(--list-outset, 0)' });
const linesClass = css({
  '--item-gap': theme.space[16],
  '&& > li': { minHeight: '72px', paddingInline: theme.space[16] },
  '& > li + li::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    right: theme.space[16],
    left: `calc(40px + ${theme.space[32]})`,
    height: '1px',
    background: theme.color.line,
  },
});

/** Holds `ListItem`s, with their heading. With several columns to compare, use a `Table`. */
export function ItemList({
  label,
  title,
  isCard = false,
  hasLines = false,
  children,
}: ItemListProps) {
  const list = (
    <ul
      aria-label={label}
      className={`${listClass} ${hasLines ? linesClass : ''}`}
    >
      {children}
    </ul>
  );
  return (
    <div>
      {title !== undefined && <h3 className={titleClass}>{title}</h3>}
      {isCard ? <Card inset="rows">{list}</Card> : list}
    </div>
  );
}
