import { useRef, type ComponentProps } from 'react';

import { css } from '@emotion/css';

import { useFollow } from '../motion';
import { theme } from '../theme';

type BarRowProps = Omit<ComponentProps<'li'>, 'className'> & {
  /** Its place in the list, from 0. */
  place: number;
  /** `compared` has two bars in each row, and ends with two values. */
  look?: 'single' | 'compared';
};

const rowClass = css({
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  alignItems: 'center',
});
const looks = {
  single: css({ minHeight: `var(--row-height, ${theme.space[32]})` }),
  compared: css({
    '& > :nth-child(n + 3)': { textAlign: 'right', whiteSpace: 'nowrap' },
  }),
};

/** A row of a list of bars, which goes to its new place when the order changes. */
export function BarRow({ place, look = 'single', ...props }: BarRowProps) {
  const ref = useRef<HTMLLIElement>(null);
  useFollow(ref, place, 'Y');
  return <li ref={ref} className={`${rowClass} ${looks[look]}`} {...props} />;
}
