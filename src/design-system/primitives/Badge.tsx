import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme, type Hue } from '../theme';

type BadgeProps = {
  children: ReactNode;
  /** `count` is a number that waits for you. */
  look?: 'state' | 'count';
  /** The colour of a state. Its words say the same. */
  hue?: Hue;
};

const looks = {
  state: css({
    padding: `${theme.space[4]} ${theme.space[12]}`,
    background: theme.hue.wash,
    color: theme.hue.textStrong,
    lineHeight: '18px',
  }),
  count: css({
    minWidth: '20px',
    padding: `0 ${theme.space[8]}`,
    background: theme.color.ink,
    color: theme.color.card,
    lineHeight: '20px',
    textAlign: 'center',
  }),
};
const badgeClass = css({
  display: 'inline-block',
  flex: 'none',
  borderRadius: theme.corner.full,
  fontSize: theme.text.small,
  fontWeight: theme.weight.medium,
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
});

/** The state of a thing, such as Paid or Due today, or how many wait. For a transaction's own label use `Tag`. */
export function Badge({ children, look = 'state', hue = 'gray' }: BadgeProps) {
  return (
    <span className={`${badgeClass} ${looks[look]}`} data-hue={hue}>
      {children}
    </span>
  );
}
