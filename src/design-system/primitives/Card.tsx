import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { media, theme } from '../theme';

type CardProps = {
  children: ReactNode;
  /** `content` for text and charts, `list` for rows under a header strip, `rows` for rows alone, `form` for one form on a page. */
  inset?: 'content' | 'list' | 'rows' | 'form';
  /** Fills the height it is given, for the last card of a side column. */
  isStretched?: boolean;
  /** Its name for screen readers, when it has no heading. */
  label?: string;
};

const { space } = theme;
const insets = {
  content: css({
    padding: `${space[16]} ${space[20]} ${space[20]}`,
    [media.phone]: { padding: `${space[12]} ${space[16]} ${space[16]}` },
  }),
  list: css({ paddingBottom: space[8] }),
  rows: css({ paddingBlock: space[8] }),
  form: css({
    padding: space[24],
    [media.phone]: { padding: space[16] },
  }),
};
const cardClass = css({
  '--list-outset': 0,
  position: 'relative',
  minWidth: 0,
  borderRadius: theme.corner.card,
  background: theme.color.card,
  boxShadow: theme.shadow.card,
});
const stretchedClass = css({
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
});

/** The white surface that everything on a page stands on. */
export function Card({
  children,
  inset = 'content',
  isStretched = false,
  label,
}: CardProps) {
  return (
    <section
      className={`${cardClass} ${insets[inset]} ${isStretched ? stretchedClass : ''}`}
      aria-label={label}
      data-stretched={isStretched || undefined}
      data-moves="block"
    >
      {children}
    </section>
  );
}
