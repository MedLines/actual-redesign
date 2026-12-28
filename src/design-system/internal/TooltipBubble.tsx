import type { ReactNode } from 'react';
import { Tooltip } from 'react-aria-components';

import { css } from '@emotion/css';

import { motion } from '../motion';
import { theme } from '../theme';

export type TooltipBubbleProps = {
  /** Words, or a note as `Markdown`. */
  text: ReactNode;
  placement?: 'top' | 'bottom' | 'start' | 'end';
};

const tooltipClass = css({
  maxWidth: '280px',
  padding: `${theme.space[8]} ${theme.space[12]}`,
  borderRadius: theme.corner.menu,
  background: theme.color.popover,
  color: theme.color.onPopover,
  fontSize: theme.text.small,
  whiteSpace: 'pre-line',
  fontVariantNumeric: 'tabular-nums',
  pointerEvents: 'none',
  ...motion.steady,
  '&[data-entering]': motion.fadeIn,
  '&[data-exiting]': motion.fadeOut,
});

/** The dark tip itself, for a part that is its own trigger. */
export function TooltipBubble({ text, placement = 'top' }: TooltipBubbleProps) {
  return (
    <Tooltip
      className={tooltipClass}
      placement={placement}
      offset={8}
      containerPadding={8}
    >
      {text}
    </Tooltip>
  );
}
