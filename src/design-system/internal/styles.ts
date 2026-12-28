import { css } from '@emotion/css';

import { motion } from '../motion';
import { media, theme } from '../theme';

/** Shared by several parts. Screens never import from this folder. */

const { color, corner, shadow, size, space, text, weight } = theme;

/** One line of text that ends in … when there is no room. */
export const truncate = {
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const;

/** Something put aside, such as a hidden category: every text goes quiet, and its picture and bar fade. */
export const putAside = {
  color: color.inkSoft,
  '--color-ink': 'var(--color-ink-soft)',
  '--color-ink-mid': 'var(--color-ink-soft)',
  '& [data-hue]': { opacity: 0.5 },
} as const;

/** On a phone a control takes touches on 44 by 44, however small it is drawn. */
const fingerSize = {
  inset: 'auto',
  top: '50%',
  left: '50%',
  width: 'max(100%, 44px)',
  height: 'max(100%, 44px)',
  translate: '-50% -50%',
} as const;

/** Takes presses around a small control: `extra` with a pointer, and enough for a finger on a phone. */
export const touchTarget = (extra: string) =>
  ({
    position: 'relative',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: extra,
      [media.phone]: fingerSize,
    },
  }) as const;

/** The same for a control that is large enough for a pointer. Goes in `media.phone`. */
export const fingerTarget = {
  position: 'relative',
  '&::after': { content: '""', position: 'absolute', ...fingerSize },
} as const;

/** On a phone the round buttons of a page float on it, whatever look they have elsewhere. */
export const raisedRoundButtons = {
  '--round-button-fill': color.card,
  '--round-button-ink': color.ink,
  '--round-button-shadow': shadow.card,
} as const;

/** The pages before a budget is open keep a light title on a phone too. */
export const lightTitle = {
  '--title-weight': weight.regular,
  '--title-spacing': '-0.028em',
} as const;

/** Fields as rows of a card: the label at the left, the value beside it without a box. */
export const fieldsInRows = {
  '--field-border': '0',
  '--field-fill': 'transparent',
  '--field-inset': '0',
  '--field-height': size.roundField,
} as const;

export const labelClass = css({
  display: 'block',
  marginBottom: space[4],
  color: color.inkDim,
  fontSize: text.small,
  fontWeight: weight.medium,
});

export type FieldLook = 'box' | 'row';

/** The box of everything you type in or choose from. `row` is for editing inside a table. */
export const fieldBox = (look: FieldLook = 'box') =>
  ({
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    minWidth: 0,
    height: look === 'row' ? size.row : `var(--field-height, ${size.field})`,
    margin: 0,
    padding: `0 var(--field-inset, ${space[12]})`,
    border: look === 'row' ? 0 : `var(--field-border, 1px solid ${color.line})`,
    borderRadius: look === 'row' ? corner.row : corner.field,
    background:
      look === 'row' ? color.fill : `var(--field-fill, ${color.field})`,
    color: color.ink,
    fontSize: text.field,
    fontWeight: weight.medium,
    fontVariantNumeric: 'tabular-nums',
    '&[data-disabled]': { opacity: 0.4 },
    '&[data-invalid]': { borderColor: color.negative },
    '&[data-focused], &[data-focus-visible], &:focus': {
      outline: `2px solid ${color.focus}`,
      outlineOffset: '2px',
    },
  }) as const;

/** The dark surface of menus, dropdowns and the calendar. */
export const popoverSurface = {
  background: color.popover,
  color: color.onPopover,
  boxShadow: shadow.popover,
  // It grows out of what opened it.
  transformOrigin: 'var(--trigger-anchor-point)',
  outline: 'none',
  ...motion.steady,
  '&[data-entering]': motion.listIn,
  '&[data-exiting]': motion.fadeOut,
} as const;

/** The panel clips and the list in it scrolls, so the scrollbar stays inside the round corners. */
export const popoverFrame = {
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
} as const;

/** The list in a panel. Its last row fades out while there is more below. */
export const popoverList = {
  minHeight: 0,
  overflow: 'hidden auto',
  overscrollBehavior: 'contain',
  marginBlock: space[8],
  paddingInline: space[8],
  outline: 'none',
  scrollbarColor: `${color.popoverQuiet} transparent`,
  scrollbarWidth: 'thin',
  '&::after': {
    content: '""',
    position: 'sticky',
    zIndex: 1,
    bottom: 0,
    display: 'block',
    height: space[32],
    marginTop: `-${space[32]}`,
    background: `linear-gradient(transparent, ${color.popover})`,
    opacity: 0,
    pointerEvents: 'none',
    ...motion.whileMoreBelow,
  },
} as const;

export const listPanelClass = css({
  ...popoverSurface,
  minWidth: 'var(--trigger-width)',
  maxWidth: 'min(360px, calc(100vw - 24px))',
  borderRadius: corner.list,
  ...popoverFrame,
});

export const listBoxClass = css(popoverList);

export const optionClass = css({
  display: 'flex',
  alignItems: 'center',
  gap: space[8],
  minHeight: '36px',
  padding: `0 ${space[12]}`,
  borderRadius: corner.small,
  fontSize: text.body,
  cursor: 'pointer',
  outline: 'none',
  '&[data-focused], &[data-hovered]': { background: color.popoverHover },
  '&[data-disabled]': { opacity: 0.4, cursor: 'default' },
  [media.phone]: { minHeight: '48px' },
});

export const optionGroupLabelClass = css({
  padding: `${space[8]} ${space[12]} ${space[4]}`,
  color: color.popoverQuiet,
  fontSize: text.small,
});

/**
 * A card that stays under the page header while rows scroll past. The strip
 * behind it hides them at its round corners and in the gap above. It lies over
 * the card's own outline, so the card on top of it draws that again.
 */
export const stuckCard = {
  position: 'sticky',
  zIndex: 3,
  top: '76px',
  '&::before': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    // As wide as the outline of the cards that scroll past.
    insetInline: '-1px',
    top: `-${theme.space[12]}`,
    height: theme.space[32],
    background: theme.color.page,
  },
  '&::after': {
    content: '""',
    position: 'absolute',
    zIndex: -1,
    inset: 0,
    borderRadius: theme.corner.card,
    background: theme.color.card,
    boxShadow: theme.shadow.card,
  },
  [media.phone]: { position: 'static' },
} as const;
