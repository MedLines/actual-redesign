import type { ReactNode } from 'react';

import { css } from '@emotion/css';

import { theme, type Space } from '../theme';

type StackProps = {
  children: ReactNode;
  gap?: Space | 0;
  align?: 'stretch' | 'start' | 'center' | 'end';
  as?: 'div' | 'section' | 'ul' | 'ol' | 'form';
};

const alignment = {
  stretch: 'stretch',
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
} as const;

/** Puts things under each other with the same space between them. */
export function Stack({
  children,
  gap = 12,
  align = 'stretch',
  as: Element = 'div',
}: StackProps) {
  return (
    <Element
      className={css({
        display: 'flex',
        flexDirection: 'column',
        alignItems: alignment[align],
        gap: gap === 0 ? 0 : theme.space[gap],
        minWidth: 0,
      })}
    >
      {children}
    </Element>
  );
}
