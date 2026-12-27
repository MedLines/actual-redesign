import { motion } from '../motion';
import { media, theme } from '../theme';

import { fingerTarget } from './styles';

const { color, corner, shadow, size, space, text, weight } = theme;

export type ButtonVariant = 'light' | 'main' | 'quiet' | 'field' | 'onPopover';
export type ButtonSize = 'regular' | 'small' | 'large';
export type ButtonTone = 'default' | 'danger';

const heights = {
  regular: size.control,
  small: size.controlSmall,
  large: size.controlLarge,
};

const surfaces = {
  light: { background: color.card, boxShadow: shadow.button },
  main: {
    background: color.actionFill,
    boxShadow: shadow.action,
    color: color.onAction,
  },
  quiet: { background: 'none', color: color.inkMid },
  field: {
    justifyContent: 'space-between',
    minWidth: '184px',
    [media.phone]: { minWidth: '192px' },
    paddingRight: space[12],
    background: color.fill,
  },
  onPopover: { background: color.popoverHover, color: color.onPopover },
} as const;

/** Lays a colour over a surface that may be a gradient. */
const tintOver = {
  '&::before': {
    content: '""',
    position: 'absolute',
    inset: 0,
    borderRadius: 'inherit',
    background: color.hover,
    opacity: 0,
    pointerEvents: 'none',
  },
  '&[data-hovered]::before, &[aria-expanded="true"]::before': { opacity: 1 },
} as const;

/** The look of a button, for a button, a link and a file picker. */
export function buttonStyle({
  variant,
  size: buttonSize,
  tone,
  isFullWidth,
  isSpread = false,
}: {
  variant: ButtonVariant;
  size: ButtonSize;
  tone: ButtonTone;
  isFullWidth: boolean;
  /** The words at the start and the chevron at the end. */
  isSpread?: boolean;
}) {
  return {
    position: 'relative',
    [media.phone]: fingerTarget,
    display: 'inline-flex',
    flex: isFullWidth ? '1 1 auto' : 'none',
    alignItems: 'center',
    justifyContent: isSpread ? 'space-between' : 'center',
    gap: space[8],
    width: isFullWidth ? '100%' : undefined,
    minWidth: 0,
    height: heights[buttonSize],
    padding: `0 ${space[16]}`,
    borderRadius: corner.full,
    color: color.ink,
    fontSize: buttonSize === 'small' ? text.small : text.body,
    fontWeight: weight.medium,
    letterSpacing: 'normal',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    ...surfaces[variant],
    ...(tone === 'danger' && { color: color.negative }),
    ...tintOver,
    ...motion.press,
    '&[data-disabled]': { opacity: 0.35, cursor: 'default' },
  } as const;
}
