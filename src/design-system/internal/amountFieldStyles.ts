import { css } from '@emotion/css';

import { media, theme } from '../theme';

import { fieldBox } from './styles';

const { color, corner, space, text, weight } = theme;

const bare = {
  minWidth: 0,
  padding: 0,
  border: 0,
  outline: 'none',
  background: 'none',
  fontVariantNumeric: 'tabular-nums',
} as const;

export const amountInputClass = {
  box: css(fieldBox('box')),
  row: css({ ...fieldBox('row'), textAlign: 'right' }),
  bar: css({
    ...bare,
    flex: 1,
    fontSize: text.title,
    fontWeight: weight.medium,
    textAlign: 'right',
  }),
  large: css({
    ...bare,
    fieldSizing: 'content',
    minWidth: '2ch',
    maxWidth: '100%',
    height: '41px',
    '&::placeholder': { color: color.inkFaint, opacity: 1 },
  }),
  // At rest it reads as an amount in the row. The fill reaches past the digits, which stay on their edge.
  cell: css({
    ...bare,
    width: `calc(100% + ${space[16]})`,
    height: space[28],
    marginInline: `-${space[8]}`,
    padding: `0 ${space[8]}`,
    borderRadius: corner.small,
    fontSize: text.body,
    fontWeight: weight.medium,
    textAlign: 'right',
    '&::placeholder': { color: color.inkFaint },
    '&[data-focused]': {
      outline: `2px solid ${color.focus}`,
      background: color.fill,
    },
    '&[data-invalid]': { color: color.negative },
    [media.hover]: {
      '&:hover, [role="row"]:hover &': { background: color.fill },
    },
  }),
  line: css({
    ...bare,
    fieldSizing: 'content',
    minWidth: '4ch',
    height: space[28],
    boxShadow: `inset 0 -1px 0 ${color.inkFaint}`,
    fontSize: text.field,
    fontWeight: weight.medium,
    textAlign: 'right',
  }),
};
export const largeAmountClass = css({
  display: 'inline-flex',
  alignItems: 'baseline',
  maxWidth: '100%',
  boxShadow: `inset 0 -2px 0 ${color.ink}`,
  fontSize: text.display,
  letterSpacing: '-0.04em',
  '& input': { fontSize: 'inherit', letterSpacing: 'inherit' },
  '& > span': { color: color.inkFaint },
  '&:has([data-invalid])': { boxShadow: `inset 0 -2px 0 ${color.negative}` },
});
export const barAmountClass = css({
  ...fieldBox(),
  height: space[48],
  gap: space[12],
  padding: `0 ${space[16]}`,
  borderRadius: corner.notice,
  '&:focus-within': {
    outline: `2px solid ${color.focus}`,
    outlineOffset: '2px',
  },
});
export const barAmountLabelClass = css({
  color: color.inkDim,
  fontSize: text.body,
});

/** For several months beside each other, where every amount you can change shows its box. */
export const filledCellClass = css({
  '&&': {
    width: '100%',
    marginInline: 0,
    paddingLeft: space[4],
    background: color.fill,
  },
});

export const toEndClass = css({ '&&': { textAlign: 'right' } });

export const fullWidthLineClass = css({
  '&&': { display: 'flex', boxShadow: `inset 0 -1px 0 ${color.line}` },
  '&&:focus-within': { boxShadow: `inset 0 -1px 0 ${color.ink}` },
  '&&:has([data-invalid])': {
    boxShadow: `inset 0 -1px 0 ${color.negative}`,
  },
  '& > input': { flex: 1 },
});
