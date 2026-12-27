import { useRef, type ReactNode } from 'react';

import { css } from '@emotion/css';

import { useFollow } from '../motion';
import { theme } from '../theme';

import { smallPartClass } from './displayStyle';

type BesideNumberProps = {
  /** The number it stands beside. When that gets longer or shorter, this goes along. */
  number: number | string;
  /** `small` for cents and units, `word` for a unit with letters, `negative` for the cents of a number in red. */
  look?: 'small' | 'word' | 'negative' | 'plain';
  children: ReactNode;
};

const partClass = css({ display: 'inline-block' });
const looks = {
  plain: '',
  small: smallPartClass,
  word: `${smallPartClass} ${css({ '&&': { marginLeft: theme.space[4] } })}`,
  negative: `${smallPartClass} ${css({ '&&': { color: 'inherit', opacity: 0.9 } })}`,
};

/** What stands beside a number on its line: its cents, its unit, its name, or `of $2,805`. */
export function BesideNumber({
  number,
  look = 'plain',
  children,
}: BesideNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useFollow(ref, number);
  return (
    <span ref={ref} className={`${partClass} ${looks[look]}`}>
      {children}
    </span>
  );
}
