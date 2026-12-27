import { useContext, type ReactNode } from 'react';

import { css } from '@emotion/css';

import { showWhenCut } from '../internal/showWhenCut';
import { truncate } from '../internal/styles';
import { InCellContext } from '../internal/tableContext';
import { theme } from '../theme';

const tones = {
  inherit: 'inherit',
  ink: theme.color.ink,
  mid: theme.color.inkMid,
  soft: theme.color.inkSoft,
  dim: theme.color.inkDim,
  faint: theme.color.inkFaint,
  negative: theme.color.negative,
  positive: theme.color.positive,
  due: theme.color.due,
} as const;
export type TextTone = keyof typeof tones;

type TextProps = {
  children: ReactNode;
  size?: 'title' | 'body' | 'small';
  /** Strongest first: ink, mid, soft, dim, faint. The rest are states. */
  tone?: TextTone;
  weight?: 'regular' | 'medium';
  align?: 'start' | 'center' | 'end';
  /** In a `Table` it is `truncate` unless set, elsewhere `normal`. `truncate` keeps one line that ends in …, `balance` makes the lines of a short text equally long. */
  wrap?: 'normal' | 'truncate' | 'balance' | 'none';
  as?: 'span' | 'p' | 'div' | 'strong' | 'small' | 'li' | 'time';
};

const wraps = {
  normal: { textWrap: 'pretty' },
  truncate,
  balance: { textWrap: 'balance' },
  none: { whiteSpace: 'nowrap' },
} as const;

/** Any words that are not a heading, a label or an amount. */
export function Text({
  children,
  size = 'body',
  tone = 'inherit',
  weight = 'regular',
  align,
  wrap: chosenWrap,
  as: Element = 'span',
}: TextProps) {
  const isInCell = useContext(InCellContext);
  const wrap = chosenWrap ?? (isInCell ? 'truncate' : 'normal');
  return (
    <Element
      className={css({
        ...(wrap === 'truncate' && { display: 'block' }),
        color: tones[tone],
        fontSize: theme.text[size],
        fontWeight: theme.weight[weight],
        textAlign: align,
        ...(size === 'title' && {
          lineHeight: theme.space[24],
          letterSpacing: '-0.02em',
        }),
        fontVariantNumeric: 'tabular-nums',
        ...wraps[wrap],
      })}
      onPointerEnter={wrap === 'truncate' ? showWhenCut : undefined}
    >
      {children}
    </Element>
  );
}
