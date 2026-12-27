import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme, type Space } from '../theme';

type InlineProps = {
  children: ReactNode;
  gap?: Space | 0;
  align?: 'center' | 'baseline' | 'start' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between';
  /** `wrap` starts a new line when there is no room, `equal` makes every child as wide. */
  layout?: 'line' | 'wrap' | 'equal';
  as?: 'div' | 'span' | 'ul' | 'p';
};

const alignment = {
  center: 'center',
  baseline: 'baseline',
  start: 'flex-start',
  end: 'flex-end',
  stretch: 'stretch',
} as const;
const justification = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
} as const;

/** Puts things beside each other with the same space between them. */
export function Inline({
  children,
  gap = 8,
  align = 'center',
  justify = 'start',
  layout = 'line',
  as: Element = 'div',
}: InlineProps) {
  return (
    <Element
      className={css({
        display: 'flex',
        flexWrap: layout === 'wrap' ? 'wrap' : 'nowrap',
        alignItems: alignment[align],
        justifyContent: justification[justify],
        gap: gap === 0 ? 0 : theme.space[gap],
        minWidth: 0,
        ...(layout === 'equal' && {
          '&& > *': { flex: '1 1 0', minWidth: 0 },
          // Buttons give up some of their own room before their words are cut.
          '&& > :is(button, a)': { paddingInline: theme.space[12] },
        }),
      })}
    >
      {children}
    </Element>
  );
}
