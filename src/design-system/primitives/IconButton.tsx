import type { ReactNode } from 'react';
import {
  Button as AriaButton,
  Link as AriaLink,
  TooltipTrigger,
} from 'react-aria-components';

import { css } from '@emotion/css';

import { touchTarget } from '../internal/styles';
import { TooltipBubble } from '../internal/TooltipBubble';
import { motion } from '../motion';
import { media, theme } from '../theme';

import { Icon, type IconName } from './Icon';

const { color, corner, shadow, size, space } = theme;

const diameters = {
  alone: size.control,
  field: size.roundField,
  row: size.roundRow,
  small: space[24],
  tiny: space[16],
} as const;
const iconSizes = {
  alone: 20,
  field: 20,
  row: 18,
  small: 15,
  tiny: 14,
} as const;

const looks = {
  fill: {
    background: `var(--round-button-fill, ${color.fill})`,
    boxShadow: 'var(--round-button-shadow, none)',
  },
  quiet: {
    background: 'var(--round-button-fill, transparent)',
    boxShadow: 'var(--round-button-shadow, none)',
    color: `var(--round-button-ink, ${color.inkDim})`,
  },
  /** `quiet` in a row, which never floats. */
  bare: { color: color.inkDim },
  raised: { background: color.card, boxShadow: shadow.card },
  accent: { background: color.accentFill, color: color.onAccent },
} as const;

const shownOnRowHover = {
  [media.hover]: {
    '&:not([data-focus-visible], [aria-expanded="true"])': { opacity: 0 },
    '[role="row"]:hover &&, li:hover &&': { opacity: 1 },
  },
} as const;

type IconButtonProps = {
  icon: IconName;
  /** What it does, for a screen reader and on hover. */
  label: string;
  /** `alone` 40 (44 on a phone), `field` 48 beside a field, `row` 32 inside a row, `small` 24 for a mark beside a name such as a note, `tiny` 16 past the end of an amount. Always a true circle. */
  size?: keyof typeof diameters;
  /** `fill` has a quiet background, `quiet` none until you point at it, `raised` floats on the page, `accent` adds something new. */
  look?: 'fill' | 'quiet' | 'raised' | 'accent';
  /** `onRowHover` keeps a long list calm: it shows when you point at its row or reach it with the keyboard. */
  appears?: 'always' | 'onRowHover';
  /** On for a button that stays pressed. */
  isPressed?: boolean;
  isDisabled?: boolean;
  /** Says more on hover than the label does, such as the note itself. */
  tip?: ReactNode;
  /** Off where the icon needs no explaining, such as closing a dialog. */
  hasTooltip?: boolean;
  /** Gives a button inside a React Aria part its job, such as `close`. */
  slot?: 'close' | 'previous' | 'next';
  href?: string;
  /** Opens another site in its own tab. */
  isExternal?: boolean;
  onPress?: () => void;
};

/** A round button with an icon and no words. */
export function IconButton({
  icon,
  label,
  size: buttonSize = 'alone',
  look = 'fill',
  appears = 'always',
  isPressed,
  isDisabled,
  tip,
  hasTooltip = true,
  slot,
  href,
  isExternal = false,
  onPress,
}: IconButtonProps) {
  const isInRow = buttonSize !== 'alone' && buttonSize !== 'field';
  const chosenLook = looks[isInRow && look === 'quiet' ? 'bare' : look];
  const className = css({
    ...touchTarget(isInRow ? '-6px' : '-4px'),
    display: 'grid',
    flex: 'none',
    placeItems: 'center',
    width: diameters[buttonSize],
    height: diameters[buttonSize],
    borderRadius: corner.full,
    color: color.ink,
    ...chosenLook,
    ...(buttonSize === 'tiny' && { marginRight: `-${space[16]}` }),
    ...(appears === 'onRowHover' && shownOnRowHover),
    ...motion.press,
    ...(look !== 'accent' && {
      '&[data-hovered], &[aria-expanded="true"], &[aria-pressed="true"]': {
        background: look === 'quiet' ? color.fill : color.fillHover,
        color: color.ink,
      },
    }),
    '&[data-disabled]': { opacity: 0.35, cursor: 'default' },
    [media.phone]: chosenLook,
  });
  const shared = {
    className,
    'aria-label': label,
    isDisabled,
    onPress,
  };
  const picture = <Icon name={icon} size={iconSizes[buttonSize]} />;
  const button =
    href === undefined ? (
      <AriaButton {...shared} slot={slot} aria-pressed={isPressed}>
        {picture}
      </AriaButton>
    ) : (
      <AriaLink
        {...shared}
        href={href}
        {...(isExternal && { target: '_blank', rel: 'noreferrer' })}
      >
        {picture}
      </AriaLink>
    );
  if (!hasTooltip) return button;
  return (
    <TooltipTrigger delay={400} closeDelay={0}>
      {button}
      <TooltipBubble text={tip ?? label} />
    </TooltipTrigger>
  );
}
